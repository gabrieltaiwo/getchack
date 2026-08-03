import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'dart:io';
import 'repositories/security_repository_impl.dart';

class ApiClient {
  static final ApiClient _instance = ApiClient._internal();
  factory ApiClient() => _instance;

  late Dio dio;
  final FlutterSecureStorage secureStorage = const FlutterSecureStorage();
  
  // Use 10.0.2.2 for Android emulator to hit localhost
  // Use localhost or 127.0.0.1 for iOS simulator
  final String baseUrl = Platform.isAndroid ? 'http://10.0.2.2:3000/api' : 'http://127.0.0.1:3000/api';

  ApiClient._internal() {
    dio = Dio(
      BaseOptions(
        baseUrl: baseUrl,
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 10),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      ),
    );

    dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final accessToken = await secureStorage.read(key: 'access_token');
        if (accessToken != null) {
          options.headers['Authorization'] = 'Bearer $accessToken';
        }
        return handler.next(options);
      },
      onError: (DioException error, handler) async {
        if (error.response?.statusCode == 401 && 
            !error.requestOptions.path.contains('/mobile/auth/login') &&
            !error.requestOptions.path.contains('/mobile/auth/refresh')) {
          
          final success = await refreshToken();
          if (success) {
            // Retry the original request
            final opts = error.requestOptions;
            final accessToken = await secureStorage.read(key: 'access_token');
            opts.headers['Authorization'] = 'Bearer $accessToken';
            
            try {
              final cloneReq = await dio.request(
                opts.path,
                options: Options(
                  method: opts.method,
                  headers: opts.headers,
                ),
                data: opts.data,
                queryParameters: opts.queryParameters,
              );
              return handler.resolve(cloneReq);
            } catch (e) {
              return handler.next(error);
            }
          } else {
            // Logout user or handle session expiration
            await secureStorage.delete(key: 'access_token');
            await secureStorage.delete(key: 'refresh_token');
          }
        }
        return handler.next(error);
      },
    ));
  }

  Future<bool> refreshToken() async {
    try {
      final refresh = await secureStorage.read(key: 'refresh_token');
      if (refresh == null) return false;

      // Use a separate dio instance to avoid infinite loops in interceptor
      final refreshDio = Dio(BaseOptions(baseUrl: baseUrl));
      final response = await refreshDio.post('/mobile/auth/refresh', data: {
        'refreshToken': refresh,
      });

      if (response.statusCode == 200) {
        final newAccessToken = response.data['accessToken'];
        await secureStorage.write(key: 'access_token', value: newAccessToken);
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  Future<Map<String, dynamic>> login(String email, String code) async {
    final response = await dio.post('/mobile/auth/login', data: {
      'email': email,
      'code': code,
    });
    
    if (response.statusCode == 200) {
      final data = response.data;
      await secureStorage.write(key: 'access_token', value: data['accessToken']);
      await secureStorage.write(key: 'refresh_token', value: data['refreshToken']);
      await fetchCryptoConfig();
      return data['resident'];
    }
    throw Exception('Login failed');
  }

  Future<Map<String, dynamic>> securityLogin(String securityId, String gateCode) async {
    final response = await dio.post('/mobile/auth/security/login', data: {
      'securityId': securityId,
      'gateCode': gateCode,
    });
    
    if (response.statusCode == 200) {
      final data = response.data;
      await secureStorage.write(key: 'access_token', value: data['accessToken']);
      await secureStorage.write(key: 'refresh_token', value: data['refreshToken']);
      await secureStorage.write(key: 'user_role', value: 'security');
      await fetchCryptoConfig();
      return data['guard'];
    }
    throw Exception('Security Login failed');
  }

  Future<Map<String, dynamic>> getMe() async {
    final response = await dio.get('/mobile/resident/me');
    if (response.statusCode == 200) {
      return response.data;
    }
    throw Exception('Failed to fetch profile');
  }

  Future<List<dynamic>> getInvoices() async {
    final response = await dio.get('/mobile/invoices');
    if (response.statusCode == 200) {
      return response.data as List<dynamic>;
    }
    throw Exception('Failed to fetch invoices');
  }

  Future<Map<String, dynamic>> initializePayment(String invoiceId) async {
    final response = await dio.post('/mobile/invoices/pay', data: {
      'invoiceId': invoiceId,
    });
    if (response.statusCode == 200) {
      return response.data;
    }
    throw Exception('Failed to initialize payment');
  }

  Future<List<dynamic>> getAnnouncements() async {
    final response = await dio.get('/mobile/announcements');
    if (response.statusCode == 200) {
      return response.data as List<dynamic>;
    }
    throw Exception('Failed to fetch announcements');
  }

  Future<void> updateFcmToken(String token) async {
    final response = await dio.post('/mobile/resident/fcm', data: {
      'fcmToken': token,
    });
    if (response.statusCode != 200) {
      throw Exception('Failed to update FCM token');
    }
  }

  Future<Map<String, dynamic>> createPass({
    required String name,
    required String phone,
    required String visitDate,
  }) async {
    final response = await dio.post('/mobile/passes', data: {
      'name': name,
      'phone': phone,
      'visitDate': visitDate,
    });
    if (response.statusCode == 201) {
      return response.data;
    }
    throw Exception('Failed to create pass: ${response.data}');
  }

  Future<List<dynamic>> getPasses() async {
    final response = await dio.get('/mobile/passes');
    if (response.statusCode == 200) {
      return response.data as List<dynamic>;
    }
    throw Exception('Failed to load passes');
  }

  Future<Map<String, dynamic>> verifyPass(String qrCode) async {
    final response = await dio.post('/mobile/security/verify', data: {
      'qrCode': qrCode,
    });
    if (response.statusCode == 200) {
      return response.data;
    } else if (response.statusCode == 400 && response.data['error'] == 'Pass already used') {
      return response.data; // Return the error so UI can show "Already Used"
    }
    throw Exception(response.data['error'] ?? 'Failed to verify pass');
  }

  Future<void> fetchCryptoConfig() async {
    try {
      final response = await dio.get('/mobile/auth/config');
      if (response.statusCode == 200) {
        final data = response.data;
        await secureStorage.write(key: 'pass_crypto_key', value: data['key']);
        await secureStorage.write(key: 'pass_crypto_iv', value: data['iv']);
        await SecurityRepositoryImpl.loadKeys();
      }
    } catch (e) {
      print('Failed to fetch crypto config: $e');
    }
  }
}
