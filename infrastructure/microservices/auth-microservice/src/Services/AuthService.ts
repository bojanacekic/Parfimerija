import { Repository } from "typeorm";
import bcrypt from "bcryptjs";
import { User } from "../Domain/models/User";
import { IAuthService } from "../Domain/services/IAuthService";
import { LoginUserDTO } from "../Domain/DTOs/LoginUserDTO";
import { RegistrationUserDTO } from "../Domain/DTOs/RegistrationUserDTO";
import { OAuthUserDTO } from "../Domain/DTOs/OAuthUserDTO";
import { AuthResponseType } from "../Domain/types/AuthResponse";
import { AuthProvider } from "../Domain/enums/AuthProvider";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";
import { UserRole } from "../Domain/enums/UserRole";

export class AuthService implements IAuthService {
  private readonly saltRounds: number = parseInt(
    process.env.SALT_ROUNDS || "10",
    10
  );

  constructor(
    private userRepository: Repository<User>,
    private auditingService: IAuditingService) {}

  /**
   * LOCAL login (username + password)
   */
  async login(data: LoginUserDTO): Promise<AuthResponseType> {
    const user = await this.userRepository.findOne({
      where: { username: data.username },
    });


       if (!user || !user.password) {
      await this.auditingService.log(AuditLogType.WARNING, `Failed login attempt for username: ${data.username}`);
      return { authenificated: false }; 
    }

    const passwordMatches = await bcrypt.compare(
      data.password,
      user.password
    );

    if (!passwordMatches) {
      await this.auditingService.log(AuditLogType.WARNING, `Failed login attempt for username: ${data.username}`);
      return { authenificated: false };
    }

    await this.auditingService.log(AuditLogType.INFO, `User logged in: ${user.username}`);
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
       await this.auditingService.log(AuditLogType.ERROR,  `Registration failed: No password provided for username: ${data.username}`);
      return { authenificated: false };
    }

    const existingUser = await this.userRepository.findOne({
      where: [{ username: data.username }, { email: data.email }],
    });

    if (existingUser) {
       await this.auditingService.log(AuditLogType.ERROR, `Registration failed: Username or email already exists: ${data.username}`);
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

    await this.auditingService.log(AuditLogType.INFO, `New user registered: ${savedUser.username}`);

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
        await this.auditingService.log(AuditLogType.INFO, `OAuth linked to existing user: ${user.username}`);
      } else {

        let safeUsername = data.username || data.email.split("@")[0];
safeUsername = safeUsername + "_" + data.provider.toLowerCase();

// Proveri jedinstvenost
let finalUsername = safeUsername;
const exists = await this.userRepository.findOne({ where: { username: finalUsername } });
if (exists) {
  finalUsername = safeUsername + "_" + Date.now();
}
 // Create new OAuth user
user = this.userRepository.create({
  username: finalUsername, // ✅ Koristi jedinstveni username
       
        
          
          email: data.email,
          password: null,
          profileImage: data.profileImage ?? null,
          firstName: data.firstName ?? null,
          lastName: data.lastName ?? null,
          authProvider: data.provider,
          providerId: data.providerId,
          role: UserRole.SELLER
        });

        user = await this.userRepository.save(user);

        await this.auditingService.log(AuditLogType.INFO, `New OAuth user created: ${user.username}`);
      }
    }
    else {
      await this.auditingService.log(AuditLogType.INFO, `OAuth login for user: ${user.username}`);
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
