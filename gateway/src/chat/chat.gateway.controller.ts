import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ChatGatewayService } from './chat.gateway.service';
import { CreateChatRoomDto } from './dto/create-chat-room.dto';
import { CreateDirectRoomDto } from './dto/create-direct-room.dto';
import { ParticipantsDto } from './dto/participants.dto';
import { UpdateChatRoomDto } from './dto/update-chat-room.dto';
import { AuthGuard } from '../shared/middleware/auth.guard';

@ApiTags('ChatApp Chat Gateway')
@ApiBearerAuth('JWT-auth')
@Controller('chat')
export class ChatGatewayController {
  constructor(private readonly chatGatewayService: ChatGatewayService) {}

  @UseGuards(AuthGuard)
  @Post('rooms')
  createChatRoom(@Body() createChatRoomDto: CreateChatRoomDto, @Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.chatGatewayService.createChatRoom(createChatRoomDto, token);
  }

  @UseGuards(AuthGuard)
  @Post('rooms/direct')
  createDirectRoom(
    @Body() createDirectRoomDto: CreateDirectRoomDto,
    @Request() req,
  ) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.chatGatewayService.createDirectRoom(
      createDirectRoomDto.targetUserId,
      token,
    );
  }

  @UseGuards(AuthGuard)
  @Get('rooms')
  getUserChatRooms(@Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.chatGatewayService.getUserChatRooms(token);
  }

  @Get('public-rooms')
  getPublicChatRooms() {
    return this.chatGatewayService.getPublicChatRooms();
  }

  @UseGuards(AuthGuard)
  @Get('rooms/:id')
  getChatRoomById(@Param('id') id: string, @Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.chatGatewayService.getChatRoomById(id, token);
  }

  @UseGuards(AuthGuard)
  @Patch('rooms/:id')
  updateChatRoom(
    @Param('id') id: string,
    @Body() updateData: UpdateChatRoomDto,
    @Request() req,
  ) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.chatGatewayService.updateChatRoom(id, updateData, token);
  }

  @UseGuards(AuthGuard)
  @Delete('rooms/:id')
  deleteChatRoom(@Param('id') id: string, @Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.chatGatewayService.deleteChatRoom(id, token);
  }

  @UseGuards(AuthGuard)
  @Post('rooms/:id/participants')
  addParticipants(
    @Param('id') id: string,
    @Body() body: ParticipantsDto,
    @Request() req,
  ) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.chatGatewayService.addParticipants(
      id,
      body.participantIds,
      token,
    );
  }

  @UseGuards(AuthGuard)
  @Delete('rooms/:id/participants')
  removeParticipants(
    @Param('id') id: string,
    @Body() body: ParticipantsDto,
    @Request() req,
  ) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.chatGatewayService.removeParticipants(
      id,
      body.participantIds,
      token,
    );
  }
}
