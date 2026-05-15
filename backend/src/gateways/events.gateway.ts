import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SocketEvents } from '../common/constants/socket-events';

@WebSocketGateway({ namespace: '/events', cors: { origin: '*' } })
export class EventsGateway {
  @WebSocketServer()
  server!: Server;

  emit(event: keyof typeof SocketEvents, data: unknown) {
    this.server.emit(SocketEvents[event], {
      event: SocketEvents[event],
      timestamp: new Date().toISOString(),
      data,
    });
  }
}
