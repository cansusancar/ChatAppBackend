import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { MessagesGatewayService } from './messages.gateway.service';
import { CreateMessageDto } from '../chat/dto/create-message.dto';
import { UpdateMessageDto } from '../chat/dto/update-message.dto';
import { AuthGuard } from '../shared/middleware/auth.guard';

@ApiTags('ChatApp Messages Gateway')
@ApiBearerAuth('JWT-auth')
@Controller('messages')
export class MessagesGatewayController {
  constructor(
    private readonly messagesGatewayService: MessagesGatewayService,
  ) {}

  @UseGuards(AuthGuard)
  @Post()
  createMessage(@Body() createMessageDto: CreateMessageDto, @Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.messagesGatewayService.createMessage(createMessageDto, token);
  }

  @UseGuards(AuthGuard)
  @Get('room/:roomId')
  getRoomMessages(
    @Param('roomId') roomId: string,
    @Request() req,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 50;
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.messagesGatewayService.getRoomMessages(
      roomId,
      pageNum,
      limitNum,
      token,
    );
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  @ApiOperation({
    summary: 'Update a message',
    description:
      'Update an existing message by ID. Only the message owner can update it.',
  })
  @ApiResponse({
    status: 200,
    description: 'Message updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid data provided',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User is not the message owner',
  })
  @ApiResponse({
    status: 404,
    description: 'Message not found',
  })
  updateMessage(
    @Param('id') id: string,
    @Body() updateMessageDto: UpdateMessageDto,
    @Request() req,
  ) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.messagesGatewayService.updateMessage(
      id,
      updateMessageDto,
      token,
    );
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  deleteMessage(@Param('id') id: string, @Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.messagesGatewayService.deleteMessage(id, token);
  }

  @UseGuards(AuthGuard)
  @Post(':id/read')
  @ApiOperation({
    summary: 'Mark message as read',
    description: 'Mark a specific message as read by the current user.',
  })
  @ApiResponse({
    status: 200,
    description: 'Message marked as read successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid message ID',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 404,
    description: 'Message not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User is not a participant in the chat room',
  })
  markAsRead(@Param('id') id: string, @Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.messagesGatewayService.markAsRead(id, token);
  }

  @UseGuards(AuthGuard)
  @Get('room/:roomId/unread-count')
  getUnreadCount(@Param('roomId') roomId: string, @Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    return this.messagesGatewayService.getUnreadCount(roomId, token);
  }
}
