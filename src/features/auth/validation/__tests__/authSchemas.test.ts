import { loginSchema, registerSchema } from '../authSchemas';

describe('loginSchema', () => {
  it('accepts valid trimmed credentials', () => {
    const result = loginSchema.safeParse({
      username: '  emilys  ',
      password: 'emilyspass',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.username).toBe('emilys');
    }
  });

  it('rejects empty or short username and short password with clear messages', () => {
    const emptyResult = loginSchema.safeParse({ username: '', password: '' });
    expect(emptyResult.success).toBe(false);
    if (!emptyResult.success) {
      const messages = emptyResult.error.issues.map(i => i.message);
      expect(messages).toContain('Username is required');
      expect(messages).toContain('Password is required');
    }

    const shortResult = loginSchema.safeParse({ username: 'ab', password: '123' });
    expect(shortResult.success).toBe(false);
    if (!shortResult.success) {
      const messages = shortResult.error.issues.map(i => i.message);
      expect(messages).toContain('Username must be at least 3 characters');
      expect(messages).toContain('Password must be at least 6 characters');
    }
  });
});

describe('registerSchema', () => {
  const validPayload = {
    firstName: 'Emily',
    lastName: 'Johnson',
    username: 'emily_j',
    email: 'emily@example.com',
    password: 'secretPassword1',
    confirmPassword: 'secretPassword1',
  };

  it('accepts a valid registration payload', () => {
    const result = registerSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
  });

  it('rejects invalid email and invalid username characters', () => {
    const result = registerSchema.safeParse({
      ...validPayload,
      username: 'emily johnson!',
      email: 'not-an-email',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const byPath = Object.fromEntries(
        result.error.issues.map(issue => [issue.path.join('.'), issue.message]),
      );
      expect(byPath.username).toBe(
        'Username can only contain letters, numbers, underscores, dots, and hyphens',
      );
      expect(byPath.email).toBe('Please enter a valid email address');
    }
  });

  it('rejects mismatched password and confirmPassword on the confirmPassword field', () => {
    const result = registerSchema.safeParse({
      ...validPayload,
      confirmPassword: 'differentPassword',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const confirmIssue = result.error.issues.find(
        issue => issue.path.join('.') === 'confirmPassword',
      );
      expect(confirmIssue?.message).toBe('Passwords do not match');
    }
  });
});
