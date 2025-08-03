import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
import { UpdateChatRoomDto } from './dto/update-chat-room.dto';
import { CreateDirectRoomDto } from './dto/create-direct-room.dto';
import { ParticipantsDto } from './dto/participants.dto';
import { AuthGuard } from '../shared/middleware/auth.guard';

@ApiTags('Chat')
@ApiBearerAuth('JWT-auth')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * Creates general chat rooms (GROUP, PUBLIC) or custom private rooms
   * Multiple rooms can exist with same participants
   */
  @UseGuards(AuthGuard)
  @Post('rooms')
  createChatRoom(@Body() createChatRoomDto: CreateChatRoomDto, @Request() req) {
    return this.chatService.createChatRoom(createChatRoomDto, req.user.id);
  }

  /**
   * Creates or returns existing direct chat room between two users
   * Business Rule: Only ONE direct room can exist between two users
   */
  @UseGuards(AuthGuard)
  @Post('rooms/direct')
  createDirectRoom(
    @Body() createDirectRoomDto: CreateDirectRoomDto,
    @Request() req,
  ) {
    const targetUserId = createDirectRoomDto.targetUserId;
    const currentUserId = req.user.id;

    return this.chatService.createDirectRoom(targetUserId, currentUserId);
  }

  @UseGuards(AuthGuard)
  @Get('rooms')
  getUserChatRooms(@Request() req) {
    return this.chatService.getUserChatRooms(req.user.id);
  }

  @Get('public-rooms')
  getPublicChatRooms() {
    return this.chatService.getPublicChatRooms();
  }

  @UseGuards(AuthGuard)
  @Get('rooms/:id')
  getChatRoomById(@Param('id') id: string, @Request() req) {
    return this.chatService.getChatRoomById(id, req.user.id);
  }

  @UseGuards(AuthGuard)
  @Patch('rooms/:id')
  updateChatRoom(
    @Param('id') id: string,
    @Body() updateChatRoomDto: UpdateChatRoomDto,
    @Request() req,
  ) {
    return this.chatService.updateChatRoom(id, updateChatRoomDto, req.user.id);
  }

  @UseGuards(AuthGuard)
  @Delete('rooms/:id')
  deleteChatRoom(@Param('id') id: string, @Request() req) {
    return this.chatService.deleteChatRoom(id, req.user.id);
  }

  @UseGuards(AuthGuard)
  @Post('rooms/:id/participants')
  addParticipants(
    @Param('id') id: string,
    @Body() body: ParticipantsDto,
    @Request() req,
  ) {
    return this.chatService.addParticipants(
      id,
      body.participantIds,
      req.user.id,
    );
  }

  @UseGuards(AuthGuard)
  @Delete('rooms/:id/participants')
  removeParticipants(
    @Param('id') id: string,
    @Body() body: ParticipantsDto,
    @Request() req,
  ) {
    return this.chatService.removeParticipants(
      id,
      body.participantIds,
      req.user.id,
    );
  }
}
