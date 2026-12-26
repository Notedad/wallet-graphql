import { Args, Query, Resolver } from '@nestjs/graphql';
import { User } from './user.model.js';
import { UserService } from './user.service.js';

@Resolver()
export class AppResolver {
  constructor(private readonly users: UserService) {}

  @Query(() => User, { nullable: true })
  user(@Args('name') name: string): Promise<User | null> {
    return this.users.getUser(name);
  }

  @Query(() => String)
  ping(): string {
    return 'pong';
  }
}
