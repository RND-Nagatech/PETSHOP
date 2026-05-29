import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:geolocator/geolocator.dart';
import 'package:latlong2/latlong.dart';
import 'package:pawcare/core/theme/app_colors.dart';
import 'package:pawcare/core/theme/app_text_styles.dart';

class PickedAddress {
  final String address;
  final double latitude;
  final double longitude;

  const PickedAddress({
    required this.address,
    required this.latitude,
    required this.longitude,
  });
}

class PickAddressMapPage extends StatefulWidget {
  final String initialAddress;
  final double? initialLatitude;
  final double? initialLongitude;

  const PickAddressMapPage({
    super.key,
    this.initialAddress = '',
    this.initialLatitude,
    this.initialLongitude,
  });

  @override
  State<PickAddressMapPage> createState() => _PickAddressMapPageState();
}

class _PickAddressMapPageState extends State<PickAddressMapPage> {
  static const _fallbackCenter = LatLng(-6.9175, 107.6191);

  final _mapController = MapController();
  final _searchController = TextEditingController();
  final _dio = Dio(
    BaseOptions(
      connectTimeout: const Duration(seconds: 8),
      receiveTimeout: const Duration(seconds: 8),
      headers: {'User-Agent': 'PawCare/1.0'},
    ),
  );

  late LatLng _selectedPoint;
  String _selectedAddress = '';
  bool _isSearching = false;
  bool _isLocating = false;
  List<_MapSearchResult> _results = const [];

  @override
  void initState() {
    super.initState();
    _selectedPoint =
        widget.initialLatitude != null && widget.initialLongitude != null
            ? LatLng(widget.initialLatitude!, widget.initialLongitude!)
            : _fallbackCenter;
    _selectedAddress = widget.initialAddress;
    _searchController.text = widget.initialAddress;
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _searchAddress() async {
    final query = _searchController.text.trim();
    if (query.length < 3) return;
    setState(() => _isSearching = true);
    try {
      final response = await _dio.get<List<dynamic>>(
        'https://nominatim.openstreetmap.org/search',
        queryParameters: {
          'format': 'json',
          'limit': 8,
          'q': query,
        },
      );
      final data = response.data ?? const [];
      setState(() {
        _results = data
            .whereType<Map>()
            .map((item) => _MapSearchResult.fromJson(item))
            .where((item) => item.address.isNotEmpty)
            .toList(growable: false);
      });
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Alamat belum ditemukan. Coba kata lain.')),
      );
    } finally {
      if (mounted) setState(() => _isSearching = false);
    }
  }

  Future<String> _reverseGeocodeAddress(LatLng point) async {
    try {
      final response = await _dio.get<Map<String, dynamic>>(
        'https://nominatim.openstreetmap.org/reverse',
        queryParameters: {
          'format': 'json',
          'lat': point.latitude,
          'lon': point.longitude,
        },
      );
      return '${response.data?['display_name'] ?? ''}'.trim();
    } catch (_) {
      // The coordinate is still valid even if reverse geocoding fails.
      return '';
    }
  }

  Future<void> _reverseGeocode(LatLng point) async {
    final address = await _reverseGeocodeAddress(point);
    if (!mounted || address.isEmpty) return;
    setState(() {
      _selectedAddress = address;
      _searchController.text = address;
    });
  }

  void _movePinToMapCenter(MapPosition position, bool hasGesture) {
    final center = position.center;
    if (!hasGesture || center == null) return;
    setState(() {
      _selectedPoint = center;
      _selectedAddress = '';
    });
  }

  Future<void> _save() async {
    var address = _selectedAddress.trim().isNotEmpty
        ? _selectedAddress.trim()
        : _searchController.text.trim();
    if (address.isEmpty) {
      address = await _reverseGeocodeAddress(_selectedPoint);
    }
    if (!mounted) return;
    if (address.isEmpty) {
      address =
          '${_selectedPoint.latitude.toStringAsFixed(6)}, ${_selectedPoint.longitude.toStringAsFixed(6)}';
    }
    Navigator.pop(
      context,
      PickedAddress(
        address: address,
        latitude: _selectedPoint.latitude,
        longitude: _selectedPoint.longitude,
      ),
    );
  }

  void _selectResult(_MapSearchResult result) {
    setState(() {
      _selectedPoint = LatLng(result.latitude, result.longitude);
      _selectedAddress = result.address;
      _searchController.text = result.address;
      _results = const [];
    });
    _mapController.move(_selectedPoint, 16);
  }

  Future<void> _useCurrentLocation() async {
    setState(() => _isLocating = true);
    try {
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        if (!mounted) return;
        _showMessage('Aktifkan layanan lokasi HP dulu ya.');
        return;
      }

      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }

      if (permission == LocationPermission.denied) {
        if (!mounted) return;
        _showMessage('Izin lokasi belum diberikan.');
        return;
      }

      if (permission == LocationPermission.deniedForever) {
        if (!mounted) return;
        _showMessage('Izin lokasi diblokir. Buka pengaturan aplikasi dulu ya.');
        return;
      }

      final position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
      final point = LatLng(position.latitude, position.longitude);
      if (!mounted) return;
      setState(() {
        _selectedPoint = point;
        _selectedAddress = '';
        _results = const [];
      });
      _mapController.move(point, 17);
      await _reverseGeocode(point);
    } catch (_) {
      if (!mounted) return;
      _showMessage('Lokasi saat ini belum bisa dibaca. Coba lagi ya.');
    } finally {
      if (mounted) setState(() => _isLocating = false);
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: ColoredBox(
          color: const Color(0xFFFBFAFF),
          child: Stack(
            children: [
              FlutterMap(
                mapController: _mapController,
                options: MapOptions(
                  initialCenter: _selectedPoint,
                  initialZoom: 15,
                  onPositionChanged: _movePinToMapCenter,
                  onTap: (_, point) {
                    setState(() => _selectedPoint = point);
                    _reverseGeocode(point);
                  },
                ),
                children: [
                  TileLayer(
                    urlTemplate:
                        'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                    userAgentPackageName: 'com.pawcare.app',
                  ),
                  MarkerLayer(
                    markers: [
                      Marker(
                        point: _selectedPoint,
                        width: 54.w,
                        height: 54.w,
                        child: Icon(
                          Icons.location_pin,
                          color: AppColors.primaryPurple,
                          size: 48.sp,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
              Positioned(
                left: 16.w,
                right: 16.w,
                top: 12.h,
                child: Column(
                  children: [
                    Row(
                      children: [
                        _CircleButton(
                          icon: Icons.arrow_back_rounded,
                          onTap: () => Navigator.pop(context),
                        ),
                        SizedBox(width: 10.w),
                        Expanded(
                          child: Text(
                            'Pilih Titik Alamat',
                            textAlign: TextAlign.center,
                            style: AppTextStyles.h5.copyWith(
                              fontWeight: FontWeight.w900,
                              color: const Color(0xFF111827),
                            ),
                          ),
                        ),
                        SizedBox(width: 52.w),
                      ],
                    ),
                    SizedBox(height: 12.h),
                    Container(
                      padding: EdgeInsets.symmetric(horizontal: 14.w),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(18.r),
                        border: Border.all(color: const Color(0xFFD8DEED)),
                        boxShadow: [
                          BoxShadow(
                            color:
                                const Color(0xFF18214D).withValues(alpha: 0.08),
                            blurRadius: 22,
                            offset: const Offset(0, 10),
                          ),
                        ],
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.search_rounded,
                              color: const Color(0xFF7B849A), size: 22.sp),
                          SizedBox(width: 8.w),
                          Expanded(
                            child: TextField(
                              controller: _searchController,
                              textInputAction: TextInputAction.search,
                              onSubmitted: (_) => _searchAddress(),
                              decoration: const InputDecoration(
                                border: InputBorder.none,
                                hintText: 'Cari alamat atau nama tempat...',
                              ),
                            ),
                          ),
                          if (_isSearching)
                            SizedBox(
                              width: 18.w,
                              height: 18.w,
                              child: const CircularProgressIndicator(
                                strokeWidth: 2,
                                color: AppColors.primaryPurple,
                              ),
                            )
                          else
                            IconButton(
                              onPressed: _searchAddress,
                              icon: const Icon(Icons.search_rounded),
                              color: AppColors.primaryPurple,
                            ),
                        ],
                      ),
                    ),
                    if (_results.isNotEmpty)
                      Container(
                        constraints: BoxConstraints(maxHeight: 250.h),
                        margin: EdgeInsets.only(top: 8.h),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(18.r),
                          border: Border.all(color: const Color(0xFFE3E7F4)),
                        ),
                        child: ListView.separated(
                          shrinkWrap: true,
                          itemCount: _results.length,
                          separatorBuilder: (_, __) => const Divider(height: 1),
                          itemBuilder: (context, index) {
                            final item = _results[index];
                            return ListTile(
                              dense: true,
                              leading: const Icon(
                                Icons.location_on_outlined,
                                color: AppColors.primaryPurple,
                              ),
                              title: Text(
                                item.address,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              onTap: () => _selectResult(item),
                            );
                          },
                        ),
                      ),
                  ],
                ),
              ),
              Positioned(
                left: 16.w,
                right: 16.w,
                bottom: 18.h,
                child: Container(
                  padding: EdgeInsets.all(16.w),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(24.r),
                    boxShadow: [
                      BoxShadow(
                        color: const Color(0xFF18214D).withValues(alpha: 0.14),
                        blurRadius: 30,
                        offset: const Offset(0, 14),
                      ),
                    ],
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Titik alamat dipilih',
                        style: AppTextStyles.bodyMedium.copyWith(
                          fontWeight: FontWeight.w900,
                          color: const Color(0xFF111827),
                        ),
                      ),
                      SizedBox(height: 6.h),
                      Text(
                        _selectedAddress.isEmpty
                            ? '${_selectedPoint.latitude.toStringAsFixed(6)}, ${_selectedPoint.longitude.toStringAsFixed(6)}'
                            : _selectedAddress,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: AppTextStyles.caption.copyWith(
                          color: const Color(0xFF526086),
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      SizedBox(height: 12.h),
                      SizedBox(
                        width: double.infinity,
                        height: 46.h,
                        child: OutlinedButton.icon(
                          onPressed: _isLocating ? null : _useCurrentLocation,
                          icon: _isLocating
                              ? SizedBox(
                                  width: 17.w,
                                  height: 17.w,
                                  child: const CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: AppColors.primaryPurple,
                                  ),
                                )
                              : Icon(Icons.my_location_rounded, size: 19.sp),
                          label: Text(
                            _isLocating
                                ? 'Membaca lokasi...'
                                : 'Gunakan Lokasi Saat Ini',
                          ),
                          style: OutlinedButton.styleFrom(
                            foregroundColor: AppColors.primaryPurple,
                            side: BorderSide(
                              color: AppColors.primaryPurple
                                  .withValues(alpha: 0.35),
                            ),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(16.r),
                            ),
                            textStyle: AppTextStyles.bodySmall.copyWith(
                              fontWeight: FontWeight.w900,
                            ),
                          ),
                        ),
                      ),
                      SizedBox(height: 10.h),
                      SizedBox(
                        width: double.infinity,
                        height: 50.h,
                        child: ElevatedButton(
                          onPressed: _save,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.primaryPurple,
                            foregroundColor: Colors.white,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(16.r),
                            ),
                          ),
                          child: Text(
                            'Gunakan Titik Ini',
                            style: AppTextStyles.bodyMedium.copyWith(
                              color: Colors.white,
                              fontWeight: FontWeight.w900,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CircleButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback onTap;

  const _CircleButton({required this.icon, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      shape: const CircleBorder(),
      elevation: 3,
      child: InkWell(
        customBorder: const CircleBorder(),
        onTap: onTap,
        child: SizedBox(
          width: 44.w,
          height: 44.w,
          child: Icon(icon, color: AppColors.primaryPurple),
        ),
      ),
    );
  }
}

class _MapSearchResult {
  final String address;
  final double latitude;
  final double longitude;

  const _MapSearchResult({
    required this.address,
    required this.latitude,
    required this.longitude,
  });

  factory _MapSearchResult.fromJson(Map<dynamic, dynamic> json) {
    return _MapSearchResult(
      address: '${json['display_name'] ?? ''}',
      latitude: double.tryParse('${json['lat']}') ?? 0,
      longitude: double.tryParse('${json['lon']}') ?? 0,
    );
  }
}
