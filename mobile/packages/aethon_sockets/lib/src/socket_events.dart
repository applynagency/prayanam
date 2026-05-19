abstract final class SocketEvents {
  static const rideRequest = 'ride:request';
  static const rideAccepted = 'ride:accepted';
  static const rideStarted = 'ride:started';
  static const rideCompleted = 'ride:completed';
  static const rideCancelled = 'ride:cancelled';
  static const rideUpdate = 'ride:update';
  static const driverLocation = 'driver:location';
  static const driverHeartbeat = 'driver:heartbeat';
  static const driverHeartbeatAck = 'driver:heartbeat:ack';
  static const notificationNew = 'notification:new';
  static const ping = 'ping';
  static const pong = 'pong';
}
