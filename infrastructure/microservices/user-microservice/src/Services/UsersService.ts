import { Repository } from "typeorm";
import bcrypt from "bcryptjs";
import { IUsersService } from "../Domain/services/IUsersService";
import { User } from "../Domain/models/User";
import { UserDTO } from "../Domain/DTOs/UserDTO";
import { CreateUserDTO } from "../Domain/DTOs/CreateUserDTO";
import { UpdateUserDTO } from "../Domain/DTOs/UpdateUserDTO";
import { AuthProvider } from "../Domain/enums/AuthProvider";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class UsersService implements IUsersService {
  private readonly saltRounds = 10;

  constructor(
    private userRepository: Repository<User>,
    private readonly auditingService: IAuditingService
  ) {}


  // READ
  async getAllUsers(): Promise<UserDTO[]> {
    const users = await this.userRepository.find();
    return users.map(u => this.toDTO(u));
  }

  async getUserById(id: number): Promise<UserDTO> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new Error(`User with ID ${id} not found`);
    return this.toDTO(user);
  }


  // CREATE
  async createUser(data: CreateUserDTO): Promise<UserDTO> {

    try {
      const existing = await this.userRepository.findOne({
         where: [{ username: data.username }, { email: data.email }],
    });

    if (existing) {
      throw new Error("Username or email already exists");
    }

    const hashedPassword = data.password
      ? await bcrypt.hash(data.password, this.saltRounds)
      : null;

    const user = this.userRepository.create({
      username: data.username,
      email: data.email,
      role: data.role,
      password: hashedPassword,
      firstName: data.firstName ?? null,
      lastName: data.lastName ?? null,
      profileImage: data.profileImage ?? null,
      authProvider: AuthProvider.LOCAL,
    });

    const saved = await this.userRepository.save(user);

     await this.auditingService.log(
      AuditLogType.INFO,
      `User created: ${saved.username} (id=${saved.id})`
    );
    return this.toDTO(saved);
  }catch (error) {
    await this.auditingService.log(
      AuditLogType.ERROR,
      `create user failed: ${(error as Error).message}`
    );
    throw error;
  }
}


  // UPDATE
  async updateUser(id: number, data: UpdateUserDTO): Promise<UserDTO> {
    try {
       const user = await this.userRepository.findOne({ where: { id } });
       if (!user) throw new Error("User not found");

       if (data.email) user.email = data.email;
       if (data.firstName !== undefined) user.firstName = data.firstName;
       if (data.lastName !== undefined) user.lastName = data.lastName;
       if (data.profileImage !== undefined) user.profileImage = data.profileImage;
       if (data.role) user.role = data.role;

      if (data.password) {
        user.password = await bcrypt.hash(data.password, this.saltRounds);
       }

    const saved = await this.userRepository.save(user);
    
    await this.auditingService.log(
      AuditLogType.INFO,
      `User updated: id=${saved.id}`
    );
    return this.toDTO(saved);
  }catch (error) {
    await this.auditingService.log(
      AuditLogType.ERROR,
      `Update user failed (id=${id}): ${(error as Error).message}`
    );
    throw error;
  }
}

  
  // DELETE
  async deleteUser(id: number): Promise<void> {
     try {
      const result = await this.userRepository.delete(id);
      if (result.affected === 0) {
          throw new Error("User not found");
    }
    await this.auditingService.log(
      AuditLogType.INFO,
      `User deleted: id=${id}`
    );
  }catch (error) {
    await this.auditingService.log(
      AuditLogType.ERROR,
      `Delete user failed (id=${id}): ${(error as Error).message}`
    );
    throw error;
  }
}


  // MAPPER
  private toDTO(user: User): UserDTO {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      profileImage: user.profileImage,
    };
  }
}
