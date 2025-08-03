import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { API_CONFIG } from '../config/api.config';

@Injectable()
export class UsersGatewayService {
  private readonly backendUrl: string;

  constructor(private readonly httpService: HttpService) {
    this.backendUrl = API_CONFIG.BASE_URL;
  }

  async getProfile(authToken?: string) {
    try {
      const headers: any = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.backendUrl}/api/v1/users/profile`, {
          headers,
        }),
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to get profile',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateProfile(id: string, updateData: any, authToken?: string) {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.backendUrl}/api/v1/users/update-name-password/${id}`,
          updateData,
          { headers },
        ),
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to update profile',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async updateMyProfile(userId: string, updateData: any, authToken?: string) {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.backendUrl}/api/v1/users/update-my-profile/${userId}`,
          updateData,
          { headers },
        ),
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        error.response?.data?.message || 'Failed to update profile',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
