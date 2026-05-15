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
}
