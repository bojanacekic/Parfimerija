import { UserDTO } from "../DTOs/UserDTO";
import { CreateUserDTO } from "../DTOs/CreateUserDTO";
import { UpdateUserDTO } from "../DTOs/UpdateUserDTO";

export interface IUsersService {
  // Read
  getAllUsers(): Promise<UserDTO[]>;
  getUserById(id: number): Promise<UserDTO>;

  // Create
  createUser(data: CreateUserDTO): Promise<UserDTO>;

  // Update
  updateUser(id: number, data: UpdateUserDTO): Promise<UserDTO>;

  // Delete
  deleteUser(id: number): Promise<void>;
}
