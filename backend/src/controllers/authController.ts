import { FastifyRequest, FastifyReply } from 'fastify';
import { UserService } from '../services/userService';
import { hashPassword, comparePassword, generateToken, formatResponse } from '../utils';
import { AuthRequest } from '../middleware/auth';
import { CreateUserInput } from '../types';

export class AuthController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  // 用户注册
  register = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const userData = request.body as CreateUserInput;

      // 验证邮箱格式
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        return reply.status(400).send(
          formatResponse(false, 'Invalid email format')
        );
      }

      // 验证密码强度
      if (userData.password.length < 6) {
        return reply.status(400).send(
          formatResponse(false, 'Password must be at least 6 characters long')
        );
      }

      // 加密密码
      const hashedPassword = await hashPassword(userData.password);

      // 创建用户
      const user = await this.userService.create({
        ...userData,
        password: hashedPassword,
      });

      // 生成 JWT token
      const token = generateToken({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      });

      return reply.status(201).send(
        formatResponse(true, 'User registered successfully', {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
          },
          token,
        })
      );
    } catch (_error) {
      if (_error instanceof Error) {
        return reply.status(400).send(
          formatResponse(false, _error.message)
        );
      }
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 用户登录
  login = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { username, password } = request.body as {
        username: string;
        password: string;
      };

      // 查找用户（支持用户名或邮箱登录）
      let user = await this.userService.findByUsername(username);
      if (!user) {
        user = await this.userService.findByEmail(username);
      }

      if (!user) {
        return reply.status(404).send(
          formatResponse(false, '用户名不存在，请检查用户名或前往注册')
        );
      }

      // 验证密码
      const isPasswordValid = await comparePassword(password, user.password);
      if (!isPasswordValid) {
        return reply.status(401).send(
          formatResponse(false, '密码错误，请重新输入')
        );
      }

      // 生成 JWT token
      const token = generateToken({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      });

      return reply.status(200).send(
        formatResponse(true, 'Login successful', {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
          },
          token,
        })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取当前用户信息
  getCurrentUser = async (request: AuthRequest, reply: FastifyReply) => {
    try {
      if (!request.user) {
        return reply.status(401).send(
          formatResponse(false, 'User not authenticated')
        );
      }

      const user = await this.userService.findById(request.user.id);
      if (!user) {
        return reply.status(404).send(
          formatResponse(false, 'User not found')
        );
      }

      return reply.status(200).send(
        formatResponse(true, 'User retrieved successfully', user)
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 更新用户基本信息
  updateProfile = async (request: AuthRequest, reply: FastifyReply) => {
    try {
      if (!request.user) {
        return reply.status(401).send(
          formatResponse(false, 'User not authenticated')
        );
      }

      const { username, email } = request.body as {
        username?: string;
        email?: string;
      };

      // 验证邮箱格式
      if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return reply.status(400).send(
            formatResponse(false, 'Invalid email format')
          );
        }
      }

      // 验证用户名长度
      if (username && username.length < 3) {
        return reply.status(400).send(
          formatResponse(false, 'Username must be at least 3 characters long')
        );
      }

      // 更新用户信息
      const updatedUser = await this.userService.update(request.user.id, {
        username,
        email
      });

      return reply.status(200).send(
        formatResponse(true, 'Profile updated successfully', updatedUser)
      );
    } catch (_error) {
      if (_error instanceof Error) {
        return reply.status(400).send(
          formatResponse(false, _error.message)
        );
      }
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 修改密码
  changePassword = async (request: AuthRequest, reply: FastifyReply) => {
    try {
      if (!request.user) {
        return reply.status(401).send(
          formatResponse(false, 'User not authenticated')
        );
      }

      const { oldPassword, newPassword } = request.body as {
        oldPassword: string;
        newPassword: string;
      };

      // 验证新密码长度
      if (newPassword.length < 6) {
        return reply.status(400).send(
          formatResponse(false, 'New password must be at least 6 characters long')
        );
      }

      // 获取当前用户
      const user = await this.userService.findByUsername(request.user.username);
      if (!user) {
        return reply.status(404).send(
          formatResponse(false, 'User not found')
        );
      }

      // 验证当前密码
      const isCurrentPasswordValid = await comparePassword(oldPassword, user.password);
      if (!isCurrentPasswordValid) {
        return reply.status(401).send(
          formatResponse(false, 'Current password is incorrect')
        );
      }

      // 加密新密码
      const hashedNewPassword = await hashPassword(newPassword);

      // 更新密码
      await this.userService.changePassword(user.id, hashedNewPassword);

      return reply.status(200).send(
        formatResponse(true, 'Password changed successfully')
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 刷新 Token
  refreshToken = async (request: AuthRequest, reply: FastifyReply) => {
    try {
      if (!request.user) {
        return reply.status(401).send(
          formatResponse(false, 'User not authenticated')
        );
      }

      // 生成新的 JWT token
      const token = generateToken({
        id: request.user.id,
        username: request.user.username,
        email: request.user.email,
        role: request.user.role,
      });

      return reply.status(200).send(
        formatResponse(true, 'Token refreshed successfully', { token })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 检查邮箱是否已存在
  checkEmailAvailability = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { email } = request.body as { email: string };

      if (!email) {
        return reply.status(400).send(
          formatResponse(false, 'Email is required')
        );
      }

      // 验证邮箱格式
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return reply.status(400).send(
          formatResponse(false, 'Invalid email format')
        );
      }

      // 检查邮箱是否已存在
      const existingUser = await this.userService.findByEmail(email);
      
      return reply.status(200).send(
        formatResponse(true, existingUser ? 'Email is taken' : 'Email is available', {
          available: !existingUser
        })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 检查用户名是否已存在
  checkUsernameAvailability = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { username } = request.body as { username: string };

      if (!username) {
        return reply.status(400).send(
          formatResponse(false, 'Username is required')
        );
      }

      // 验证用户名格式（3-20个字符，字母数字下划线）
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
        return reply.status(400).send(
          formatResponse(false, 'Username must be 3-20 characters long and contain only letters, numbers, and underscores')
        );
      }

      // 检查用户名是否已存在
      const existingUser = await this.userService.findByUsername(username);
      
      return reply.status(200).send(
        formatResponse(true, existingUser ? 'Username is taken' : 'Username is available', {
          available: !existingUser
        })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 用户登出
  logout = async (request: AuthRequest, reply: FastifyReply) => {
    try {
      // JWT 是无状态的，客户端只需要删除 token 即可
      // 这里可以添加 token 到黑名单（如果需要的话）
      
      return reply.status(200).send(
        formatResponse(true, 'Logout successful')
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };
}