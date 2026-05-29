import 'package:dio/dio.dart';
import 'package:get_it/get_it.dart';
import 'package:injectable/injectable.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:pawcare/core/constants/app_constants.dart';
import 'package:pawcare/core/network/dio_client.dart';
import 'package:pawcare/core/router/app_router.dart';
import 'package:pawcare/core/services/storage_service.dart';
import 'package:pawcare/features/auth/data/datasources/auth_remote_datasource.dart';
import 'package:pawcare/features/auth/data/repositories/auth_repository_impl.dart';
import 'package:pawcare/features/auth/domain/repositories/auth_repository.dart';
import 'package:pawcare/features/auth/domain/usecases/login_usecase.dart';
import 'package:pawcare/features/auth/domain/usecases/register_usecase.dart';
import 'package:pawcare/features/auth/presentation/bloc/auth_bloc.dart';
import 'package:pawcare/features/akun/data/datasources/akun_remote_datasource.dart';
import 'package:pawcare/features/akun/data/repositories/akun_repository_impl.dart';
import 'package:pawcare/features/akun/domain/repositories/akun_repository.dart';
import 'package:pawcare/features/akun/domain/usecases/akun_usecase.dart';
import 'package:pawcare/features/akun/presentation/bloc/akun_bloc.dart';
import 'package:pawcare/features/booking_layanan/data/datasources/booking_layanan_remote_datasource.dart';
import 'package:pawcare/features/booking_layanan/data/repositories/booking_layanan_repository_impl.dart';
import 'package:pawcare/features/booking_layanan/domain/repositories/booking_layanan_repository.dart';
import 'package:pawcare/features/booking_layanan/domain/usecases/booking_layanan_usecase.dart';
import 'package:pawcare/features/booking_layanan/presentation/bloc/booking_layanan_bloc.dart';
import 'package:pawcare/features/checkout/data/datasources/checkout_remote_datasource.dart';
import 'package:pawcare/features/checkout/data/repositories/checkout_repository_impl.dart';
import 'package:pawcare/features/checkout/domain/repositories/checkout_repository.dart';
import 'package:pawcare/features/checkout/domain/usecases/checkout_usecase.dart';
import 'package:pawcare/features/checkout/presentation/bloc/checkout_bloc.dart';
import 'package:pawcare/features/home/data/datasources/home_remote_datasource.dart';
import 'package:pawcare/features/home/data/repositories/home_repository_impl.dart';
import 'package:pawcare/features/home/domain/repositories/home_repository.dart';
import 'package:pawcare/features/home/domain/usecases/home_usecase.dart';
import 'package:pawcare/features/home/presentation/bloc/home_bloc.dart';
import 'package:pawcare/features/kategori/data/datasources/kategori_remote_datasource.dart';
import 'package:pawcare/features/kategori/data/repositories/kategori_repository_impl.dart';
import 'package:pawcare/features/kategori/domain/repositories/kategori_repository.dart';
import 'package:pawcare/features/kategori/domain/usecases/kategori_usecase.dart';
import 'package:pawcare/features/kategori/presentation/bloc/kategori_bloc.dart';
import 'package:pawcare/features/keranjang/data/datasources/keranjang_remote_datasource.dart';
import 'package:pawcare/features/keranjang/data/repositories/keranjang_repository_impl.dart';
import 'package:pawcare/features/keranjang/domain/repositories/keranjang_repository.dart';
import 'package:pawcare/features/keranjang/domain/usecases/keranjang_usecase.dart';
import 'package:pawcare/features/keranjang/presentation/bloc/keranjang_bloc.dart';
import 'package:pawcare/features/lihat_booking/data/datasources/lihat_booking_remote_datasource.dart';
import 'package:pawcare/features/lihat_booking/data/repositories/lihat_booking_repository_impl.dart';
import 'package:pawcare/features/lihat_booking/domain/repositories/lihat_booking_repository.dart';
import 'package:pawcare/features/lihat_booking/domain/usecases/lihat_booking_usecase.dart';
import 'package:pawcare/features/lihat_booking/presentation/bloc/lihat_booking_bloc.dart';
import 'package:pawcare/features/pesanan/data/datasources/pesanan_remote_datasource.dart';
import 'package:pawcare/features/pesanan/data/repositories/pesanan_repository_impl.dart';
import 'package:pawcare/features/pesanan/domain/repositories/pesanan_repository.dart';
import 'package:pawcare/features/pesanan/domain/usecases/pesanan_usecase.dart';
import 'package:pawcare/features/pesanan/presentation/bloc/pesanan_bloc.dart';

final getIt = GetIt.instance;

@InjectableInit(
  initializerName: 'init',
  preferRelativeImports: true,
  asExtension: false,
)
Future<void> configureDependencies() async {
  // External Dependencies
  final sharedPreferences = await SharedPreferences.getInstance();
  getIt.registerSingleton<SharedPreferences>(sharedPreferences);

  const secureStorage = FlutterSecureStorage();
  getIt.registerSingleton<FlutterSecureStorage>(secureStorage);

  // Core Services
  getIt.registerLazySingleton<StorageService>(
    () => StorageService(
      sharedPreferences: getIt<SharedPreferences>(),
      secureStorage: getIt<FlutterSecureStorage>(),
    ),
  );

  // Dio Client
  getIt.registerLazySingleton<Dio>(() {
    final dio = Dio(
      BaseOptions(
        baseUrl: AppConstants.baseUrl,
        connectTimeout: AppConstants.connectionTimeout,
        receiveTimeout: AppConstants.receiveTimeout,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      ),
    );
    return dio;
  });

  getIt.registerLazySingleton<DioClient>(
    () => DioClient(
      dio: getIt<Dio>(),
      storageService: getIt<StorageService>(),
    ),
  );

  // Router
  getIt.registerSingleton<AppRouter>(AppRouter());

  // Auth Feature
  getIt.registerLazySingleton<AuthRemoteDataSource>(
    () => AuthRemoteDataSourceImpl(dioClient: getIt<DioClient>()),
  );

  getIt.registerLazySingleton<AuthRepository>(
    () => AuthRepositoryImpl(
      remoteDataSource: getIt<AuthRemoteDataSource>(),
      storageService: getIt<StorageService>(),
    ),
  );

  getIt.registerLazySingleton<LoginUseCase>(
    () => LoginUseCase(repository: getIt<AuthRepository>()),
  );

  getIt.registerLazySingleton<RegisterUseCase>(
    () => RegisterUseCase(repository: getIt<AuthRepository>()),
  );

  getIt.registerFactory<AuthBloc>(
    () => AuthBloc(
      loginUseCase: getIt<LoginUseCase>(),
      registerUseCase: getIt<RegisterUseCase>(),
    ),
  );

  // Akun Feature
  getIt.registerLazySingleton<AkunRemoteDataSource>(
    () => AkunRemoteDataSourceImpl(dioClient: getIt<DioClient>()),
  );

  getIt.registerLazySingleton<AkunRepository>(
    () => AkunRepositoryImpl(
      remoteDataSource: getIt<AkunRemoteDataSource>(),
      storageService: getIt<StorageService>(),
    ),
  );

  getIt.registerLazySingleton<GetAkunUseCase>(
    () => GetAkunUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<UpdateAkunProfileUseCase>(
    () => UpdateAkunProfileUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<UpdateAkunAddressUseCase>(
    () => UpdateAkunAddressUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<CreateAkunAddressUseCase>(
    () => CreateAkunAddressUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<UpdateAkunAddressItemUseCase>(
    () => UpdateAkunAddressItemUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<SetPrimaryAkunAddressUseCase>(
    () => SetPrimaryAkunAddressUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<DeleteAkunAddressUseCase>(
    () => DeleteAkunAddressUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<CreateAkunPetUseCase>(
    () => CreateAkunPetUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<UpdateAkunPetUseCase>(
    () => UpdateAkunPetUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<DeleteAkunPetUseCase>(
    () => DeleteAkunPetUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerLazySingleton<LogoutAkunUseCase>(
    () => LogoutAkunUseCase(repository: getIt<AkunRepository>()),
  );

  getIt.registerFactory<AkunBloc>(
    () => AkunBloc(
      getAkunUseCase: getIt<GetAkunUseCase>(),
      updateProfileUseCase: getIt<UpdateAkunProfileUseCase>(),
      updateAddressUseCase: getIt<UpdateAkunAddressUseCase>(),
      createAddressUseCase: getIt<CreateAkunAddressUseCase>(),
      updateAddressItemUseCase: getIt<UpdateAkunAddressItemUseCase>(),
      setPrimaryAddressUseCase: getIt<SetPrimaryAkunAddressUseCase>(),
      deleteAddressUseCase: getIt<DeleteAkunAddressUseCase>(),
      createPetUseCase: getIt<CreateAkunPetUseCase>(),
      updatePetUseCase: getIt<UpdateAkunPetUseCase>(),
      deletePetUseCase: getIt<DeleteAkunPetUseCase>(),
      logoutUseCase: getIt<LogoutAkunUseCase>(),
    ),
  );

  // Home Feature
  getIt.registerLazySingleton<HomeRemoteDataSource>(
    () => HomeRemoteDataSourceImpl(dioClient: getIt<DioClient>()),
  );

  getIt.registerLazySingleton<HomeRepository>(
    () => HomeRepositoryImpl(remoteDataSource: getIt<HomeRemoteDataSource>()),
  );

  getIt.registerLazySingleton<GetHomeUseCase>(
    () => GetHomeUseCase(repository: getIt<HomeRepository>()),
  );

  getIt.registerFactory<HomeBloc>(
    () => HomeBloc(getHomeUseCase: getIt<GetHomeUseCase>()),
  );

  // Booking Layanan Feature
  getIt.registerLazySingleton<BookingLayananRemoteDataSource>(
    () => BookingLayananRemoteDataSourceImpl(dioClient: getIt<DioClient>()),
  );

  getIt.registerLazySingleton<BookingLayananRepository>(
    () => BookingLayananRepositoryImpl(
      remoteDataSource: getIt<BookingLayananRemoteDataSource>(),
    ),
  );

  getIt.registerLazySingleton<GetBookingLayananOptionsUseCase>(
    () => GetBookingLayananOptionsUseCase(
      repository: getIt<BookingLayananRepository>(),
    ),
  );

  getIt.registerLazySingleton<CreateBookingLayananUseCase>(
    () => CreateBookingLayananUseCase(
      repository: getIt<BookingLayananRepository>(),
    ),
  );

  getIt.registerFactory<BookingLayananBloc>(
    () => BookingLayananBloc(
      getOptionsUseCase: getIt<GetBookingLayananOptionsUseCase>(),
      createBookingUseCase: getIt<CreateBookingLayananUseCase>(),
    ),
  );

  // Kategori Feature
  getIt.registerLazySingleton<KategoriRemoteDataSource>(
    () => KategoriRemoteDataSourceImpl(dioClient: getIt<DioClient>()),
  );

  getIt.registerLazySingleton<KategoriRepository>(
    () => KategoriRepositoryImpl(
      remoteDataSource: getIt<KategoriRemoteDataSource>(),
    ),
  );

  getIt.registerLazySingleton<GetKategoriUseCase>(
    () => GetKategoriUseCase(repository: getIt<KategoriRepository>()),
  );

  getIt.registerLazySingleton<GetCategoryDetailUseCase>(
    () => GetCategoryDetailUseCase(repository: getIt<KategoriRepository>()),
  );

  getIt.registerFactory<KategoriBloc>(
    () => KategoriBloc(
      getKategoriUseCase: getIt<GetKategoriUseCase>(),
      getCategoryDetailUseCase: getIt<GetCategoryDetailUseCase>(),
    ),
  );

  // Keranjang Feature
  getIt.registerLazySingleton<KeranjangRemoteDataSource>(
    () => KeranjangRemoteDataSourceImpl(dioClient: getIt<DioClient>()),
  );

  getIt.registerLazySingleton<KeranjangRepository>(
    () => KeranjangRepositoryImpl(
      remoteDataSource: getIt<KeranjangRemoteDataSource>(),
    ),
  );

  getIt.registerLazySingleton<GetKeranjangUseCase>(
    () => GetKeranjangUseCase(repository: getIt<KeranjangRepository>()),
  );

  getIt.registerLazySingleton<AddKeranjangItemUseCase>(
    () => AddKeranjangItemUseCase(repository: getIt<KeranjangRepository>()),
  );

  getIt.registerLazySingleton<UpdateKeranjangItemUseCase>(
    () => UpdateKeranjangItemUseCase(repository: getIt<KeranjangRepository>()),
  );

  getIt.registerLazySingleton<RemoveKeranjangItemUseCase>(
    () => RemoveKeranjangItemUseCase(repository: getIt<KeranjangRepository>()),
  );

  getIt.registerLazySingleton<ClearKeranjangUseCase>(
    () => ClearKeranjangUseCase(repository: getIt<KeranjangRepository>()),
  );

  getIt.registerFactory<KeranjangBloc>(
    () => KeranjangBloc(
      getKeranjangUseCase: getIt<GetKeranjangUseCase>(),
      addKeranjangItemUseCase: getIt<AddKeranjangItemUseCase>(),
      updateKeranjangItemUseCase: getIt<UpdateKeranjangItemUseCase>(),
      removeKeranjangItemUseCase: getIt<RemoveKeranjangItemUseCase>(),
      clearKeranjangUseCase: getIt<ClearKeranjangUseCase>(),
    ),
  );

  // Checkout Feature
  getIt.registerLazySingleton<CheckoutRemoteDataSource>(
    () => CheckoutRemoteDataSourceImpl(dioClient: getIt<DioClient>()),
  );

  getIt.registerLazySingleton<CheckoutRepository>(
    () => CheckoutRepositoryImpl(
      remoteDataSource: getIt<CheckoutRemoteDataSource>(),
    ),
  );

  getIt.registerLazySingleton<GetCheckoutUseCase>(
    () => GetCheckoutUseCase(repository: getIt<CheckoutRepository>()),
  );

  getIt.registerLazySingleton<SubmitCheckoutUseCase>(
    () => SubmitCheckoutUseCase(repository: getIt<CheckoutRepository>()),
  );

  getIt.registerFactory<CheckoutBloc>(
    () => CheckoutBloc(
      getCheckoutUseCase: getIt<GetCheckoutUseCase>(),
      submitCheckoutUseCase: getIt<SubmitCheckoutUseCase>(),
    ),
  );

  // Pesanan Feature
  getIt.registerLazySingleton<PesananRemoteDataSource>(
    () => PesananRemoteDataSourceImpl(dioClient: getIt<DioClient>()),
  );

  getIt.registerLazySingleton<PesananRepository>(
    () => PesananRepositoryImpl(
      remoteDataSource: getIt<PesananRemoteDataSource>(),
    ),
  );

  getIt.registerLazySingleton<GetPesananUseCase>(
    () => GetPesananUseCase(repository: getIt<PesananRepository>()),
  );

  getIt.registerLazySingleton<GetPesananDetailUseCase>(
    () => GetPesananDetailUseCase(repository: getIt<PesananRepository>()),
  );

  getIt.registerLazySingleton<UploadPesananPaymentProofUseCase>(
    () => UploadPesananPaymentProofUseCase(
      repository: getIt<PesananRepository>(),
    ),
  );

  getIt.registerFactory<PesananBloc>(
    () => PesananBloc(
      getPesananUseCase: getIt<GetPesananUseCase>(),
      uploadPaymentProofUseCase: getIt<UploadPesananPaymentProofUseCase>(),
    ),
  );

  // Lihat Booking Feature
  getIt.registerLazySingleton<LihatBookingRemoteDataSource>(
    () => LihatBookingRemoteDataSourceImpl(dioClient: getIt<DioClient>()),
  );

  getIt.registerLazySingleton<LihatBookingRepository>(
    () => LihatBookingRepositoryImpl(
      remoteDataSource: getIt<LihatBookingRemoteDataSource>(),
    ),
  );

  getIt.registerLazySingleton<GetLihatBookingsUseCase>(
    () => GetLihatBookingsUseCase(
      repository: getIt<LihatBookingRepository>(),
    ),
  );

  getIt.registerLazySingleton<GetLihatBookingDetailUseCase>(
    () => GetLihatBookingDetailUseCase(
      repository: getIt<LihatBookingRepository>(),
    ),
  );

  getIt.registerLazySingleton<UploadLihatBookingPaymentProofUseCase>(
    () => UploadLihatBookingPaymentProofUseCase(
      repository: getIt<LihatBookingRepository>(),
    ),
  );

  getIt.registerFactory<LihatBookingBloc>(
    () => LihatBookingBloc(
      getBookingsUseCase: getIt<GetLihatBookingsUseCase>(),
      uploadPaymentProofUseCase: getIt<UploadLihatBookingPaymentProofUseCase>(),
    ),
  );
}
