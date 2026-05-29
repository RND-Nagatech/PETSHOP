import 'dart:async';

import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';

class PushService {
  PushService._();

  static final _instance = PushService._();
  static PushService get instance => _instance;

  final FirebaseMessaging _fcm = FirebaseMessaging.instance;
  final FlutterLocalNotificationsPlugin _local =
      FlutterLocalNotificationsPlugin();

  final StreamController<RemoteMessage> _messageController =
      StreamController.broadcast();

  Stream<RemoteMessage> get messages => _messageController.stream;

  Future<void> init() async {
    // Request permissions (iOS) and token
    await _fcm.requestPermission();

    // Init local notifications
    const androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosInit = DarwinInitializationSettings();
    await _local.initialize(
      settings:
          const InitializationSettings(android: androidInit, iOS: iosInit),
      onDidReceiveNotificationResponse: (payload) {},
    );

    // Create a default channel for Android
    const androidChannel = AndroidNotificationChannel(
      'pawcare_default',
      'PawCare Notifications',
      description: 'General notifications',
      importance: Importance.defaultImportance,
    );
    await _local
        .resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin>()
        ?.createNotificationChannel(androidChannel);

    // Foreground handler
    FirebaseMessaging.onMessage.listen((message) {
      _messageController.add(message);
      _showLocalNotification(message);
    });

    // When the app is opened from a terminated state by a notification
    FirebaseMessaging.instance.getInitialMessage().then((message) {
      if (message != null) _messageController.add(message);
    });

    // When the app is opened from background by a notification
    FirebaseMessaging.onMessageOpenedApp.listen((message) {
      _messageController.add(message);
    });
  }

  Future<String?> getToken() => _fcm.getToken();

  Future<void> _showLocalNotification(RemoteMessage message) async {
    final notification = message.notification;
    if (notification == null) return;

    const androidDetails = AndroidNotificationDetails(
      'pawcare_default',
      'PawCare Notifications',
      channelDescription: 'General notifications',
      importance: Importance.defaultImportance,
      priority: Priority.defaultPriority,
    );
    const iosDetails = DarwinNotificationDetails();

    await _local.show(
      id: notification.hashCode,
      title: notification.title,
      body: notification.body,
      notificationDetails: const NotificationDetails(
        android: androidDetails,
        iOS: iosDetails,
      ),
    );
  }

  void dispose() {
    _messageController.close();
  }
}
