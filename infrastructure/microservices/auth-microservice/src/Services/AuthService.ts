import { Repository } from "typeorm";
import bcrypt from "bcryptjs";
import { User } from "../Domain/models/User";
import { IAuthService } from "../Domain/services/IAuthService";
import { LoginUserDTO } from "../Domain/DTOs/LoginUserDTO";
import { RegistrationUserDTO } from "../Domain/DTOs/RegistrationUserDTO";
import { OAuthUserDTO } from "../Domain/DTOs/OAuthUserDTO";
import { AuthResponseType } from "../Domain/types/AuthResponse";
import { AuthProvider } from "../Domain/enums/AuthProvider";

export class AuthService implements IAuthService {
  private readonly saltRounds: number = parseInt(
    process.env.SALT_ROUNDS || "10",
    10
  );

  constructor(private userRepository: Repository<User>) {}

  /**
   * LOCAL login (username + password)
   */
  async login(data: LoginUserDTO): Promise<AuthResponseType> {
    const user = await this.userRepository.findOne({
      where: { username: data.username },
    });

    if (!user || !user.password) {
      return { authenificated: false };
    }

    const passwordMatches = await bcrypt.compare(
      data.password,
      user.password
    );

    if (!passwordMatches) {
      return { authenificated: false };
    }

    return {
      authenificated: true,
      userData: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    };
  }

  /**
   * LOCAL registration
   */
  async register(data: RegistrationUserDTO): Promise<AuthResponseType> {
    if (!data.password) {
      return { authenificated: false };
    }

    const existingUser = await this.userRepository.findOne({
      where: [{ username: data.username }, { email: data.email }],
    });

    if (existingUser) {
      return { authenificated: false };
    }

    const hashedPassword = await bcrypt.hash(
      data.password,
      this.saltRounds
    );

    const newUser = this.userRepository.create({
      username: data.username,
      email: data.email,
      role: data.role,
      password: hashedPassword,
      firstName: data.firstName ?? null,
      lastName: data.lastName ?? null,
      profileImage: data.profileImage ?? null,
      authProvider: AuthProvider.LOCAL,
      providerId: null,
    });

    const savedUser = await this.userRepository.save(newUser);

    return {
      authenificated: true,
      userData: {
        id: savedUser.id,
        username: savedUser.username,
        role: savedUser.role,
      },
    };
  }

  /**
   * OAuth login/register (Google / GitHub)
   */
  async oauthLogin(data: OAuthUserDTO): Promise<AuthResponseType> {
    // 1) Try to find user by provider + providerId
    let user = await this.userRepository.findOne({
      where: {
        authProvider: data.provider,
        providerId: data.providerId,
      },
    });

    // 2) If not found, try to link by email
    if (!user) {
      user = await this.userRepository.findOne({
        where: { email: data.email },
      });

      if (user) {
        // Link existing account
        user.authProvider = data.provider;
        user.providerId = data.providerId;
        if (!user.profileImage && data.profileImage) {
          user.profileImage = data.profileImage;
        }
        user = await this.userRepository.save(user);
      } else {
        // Create new OAuth user
        user = this.userRepository.create({
          username: data.username,
          email: data.email,
          password: null,
          profileImage: data.profileImage ?? null,
          firstName: data.firstName ?? null,
          lastName: data.lastName ?? null,
          authProvider: data.provider,
          providerId: data.providerId,
        });

        user = await this.userRepository.save(user);
      }
    }

    return {
      authenificated: true,
      userData: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    };
  }
}
