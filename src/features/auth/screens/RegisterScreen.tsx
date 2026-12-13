import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, Icon, TextInput, type TextInputRef } from '@components/index';
import { useAuthNavigation } from '@navigation/hooks';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import { extractApiErrorMessage } from '@utils/apiError';
import { useRegisterMutation } from '../api/authApi';
import { registerSchema, type RegisterFormValues } from '../validation/authSchemas';

const createStyles = (colors: ThemeColors) => ({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.lg,
  },
  container: {
    width: '100%' as const,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center' as const,
    gap: spacing.md,
  },
  header: {
    alignItems: 'center' as const,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: 'center' as const,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center' as const,
    marginTop: spacing.xs,
  },
  errorBanner: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    gap: spacing.xs,
    backgroundColor: colors.errorSubtle,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  errorBannerText: {
    ...typography.bodySmall,
    color: colors.error,
    flex: 1,
  },
  formCard: {
    gap: spacing.md,
  },
  footerRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.xxs,
    marginBottom: spacing.lg,
  },
  footerText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  linkButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: spacing.xs,
  },
  linkButtonPressed: {
    opacity: 0.7,
  },
  linkText: {
    ...typography.label,
    color: colors.primary,
  },
});

export function RegisterScreen() {
  const navigation = useAuthNavigation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const [registerUser, { isLoading }] = useRegisterMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const lastNameRef = useRef<TextInputRef>(null);
  const usernameRef = useRef<TextInputRef>(null);
  const emailRef = useRef<TextInputRef>(null);
  const passwordRef = useRef<TextInputRef>(null);
  const confirmPasswordRef = useRef<TextInputRef>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setApiError(null);
    try {
      await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        email: values.email,
        password: values.password,
      }).unwrap();

      navigation.navigate('Login', {
        registeredUsername: values.username,
        registrationSuccess: true,
      });
    } catch (error) {
      setApiError(extractApiErrorMessage(error, 'Registration failed. Please try again.'));
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <View style={styles.header}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>
                Join ReadList to save favourites and build your reading shelf.
              </Text>
            </View>

            {apiError ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Icon name="alert-circle" size={18} color={colors.error} />
                <Text style={styles.errorBannerText}>{apiError}</Text>
              </View>
            ) : null}

            <Card style={styles.formCard}>
              <Controller
                control={control}
                name="firstName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    label="First Name"
                    placeholder="Emily"
                    leftIcon="user"
                    autoCapitalize="words"
                    returnKeyType="next"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onSubmitEditing={() => lastNameRef.current?.focus()}
                    error={errors.firstName?.message}
                    testID="register-firstname-input"
                  />
                )}
              />

              <Controller
                control={control}
                name="lastName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={lastNameRef}
                    label="Last Name"
                    placeholder="Johnson"
                    leftIcon="user"
                    autoCapitalize="words"
                    returnKeyType="next"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onSubmitEditing={() => usernameRef.current?.focus()}
                    error={errors.lastName?.message}
                    testID="register-lastname-input"
                  />
                )}
              />

              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={usernameRef}
                    label="Username"
                    placeholder="emilys"
                    leftIcon="at-sign"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onSubmitEditing={() => emailRef.current?.focus()}
                    error={errors.username?.message}
                    testID="register-username-input"
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={emailRef}
                    label="Email"
                    placeholder="emily@example.com"
                    leftIcon="mail"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    error={errors.email?.message}
                    testID="register-email-input"
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={passwordRef}
                    label="Password"
                    placeholder="At least 6 characters"
                    leftIcon="lock"
                    rightIcon={showPassword ? 'eye-off' : 'eye'}
                    onRightIconPress={() => setShowPassword(prev => !prev)}
                    rightIconAccessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                    error={errors.password?.message}
                    testID="register-password-input"
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={confirmPasswordRef}
                    label="Confirm Password"
                    placeholder="Re-enter your password"
                    leftIcon="lock"
                    rightIcon={showConfirmPassword ? 'eye-off' : 'eye'}
                    onRightIconPress={() => setShowConfirmPassword(prev => !prev)}
                    rightIconAccessibilityLabel={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onSubmitEditing={() => {
                      handleSubmit(onSubmit)();
                    }}
                    error={errors.confirmPassword?.message}
                    testID="register-confirm-password-input"
                  />
                )}
              />

              <Button
                title="Create Account"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                fullWidth
                leftIcon="user-plus"
                testID="register-submit-button"
              />
            </Card>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <Pressable
                onPress={() => navigation.navigate('Login')}
                hitSlop={layout.hitSlop}
                accessibilityRole="button"
                accessibilityLabel="Sign in"
                style={({ pressed }) => [styles.linkButton, pressed && styles.linkButtonPressed]}
                testID="go-to-login-button"
              >
                <Text style={styles.linkText}>Sign in</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
