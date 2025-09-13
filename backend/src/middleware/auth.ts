import { FastifyRequest, FastifyReply } from 'fastify';
import { verifyToken } from '../utils';

export interface AuthRequest extends FastifyRequest {
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}

export const authMiddleware = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const authHeader = request.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({
        success: false,
        message: 'Missing or invalid authorization header',
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const decoded = verifyToken(token);

    // 将用户信息添加到请求对象中
    (request as AuthRequest).user = decoded;

  } catch (_error) {
    return reply.status(401).send({
      success: false,
      message: 'Invalid or expired token',
    });
  }
};

export const adminAuthMiddleware = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    await authMiddleware(request, reply);

    const user = (request as AuthRequest).user;
    if (user?.role !== 'ADMIN') {
      return reply.status(403).send({
        success: false,
        message: 'Admin access required',
      });
    }
  } catch (_error) {
    return reply.status(401).send({
      success: false,
      message: 'Authentication failed',
    });
  }
};