import { Repository } from "typeorm";
import { User } from "../models/User";
import { AuthProvider } from "../enums/AuthProvider";
export class UsernameHelper {
  static async generateUniqueUsername(
    userRepo: Repository<User>,
    baseUsername: string,
    provider: AuthProvider
  ): Promise<string> {
    let username = `${baseUsername}_${provider.toLowerCase()}`;
    
    const existingUser = await userRepo.findOne({ 
      where: { username } 
    });
    
    if (existingUser) {
      username = `${username}_${Date.now()}`;
    }
    
    return username;
  }
}