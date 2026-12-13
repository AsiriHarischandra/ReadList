import { useEffect, useRef, useState } from 'react';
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
import {
  Button,
  Card,
  Icon,
  TextInput,
  ThemeToggleButton,
  type TextInputRef,
} from '@components/index';
import { useAuthNavigation, useTypedRoute } from '@navigation/hooks';
import { useAppDispatch } from '@store/hooks';
import { useTheme, useThemedStyles } from '@theme/ThemeProvider';
import { layout, radii, spacing, typography, type ThemeColors } from '@theme/tokens';
import { extractApiErrorMessage } from '@utils/apiError';
import { useLoginMutation } from '../api/authApi';
import { completeLogin } from '../store/authSlice';
import { loginSchema, type LoginFormValues } from '../validation/authSchemas';

const createStyles = (colors: ThemeColors) => ({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row' as const,
    justifyContent: 'flex-end' as const,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center' as const,
    padding: spacing.lg,
  },
  container: {
    width: '100%' as const,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center' as const,
    gap: spacing.md,
  },
  brandHeader: {
    alignItems: 'center' as const,
    marginBottom: spacing.xs,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: radii.lg,
    backgroundColor: colors.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginBottom: spacing.md,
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
  successBanner: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
    gap: spacing.xs,
    backgroundColor: colors.primarySubtle,
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  successBannerText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    flex: 1,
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

export function LoginScreen() {
  const navigation = useAuthNavigation();
  const route = useTypedRoute<'Login'>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const passwordRef = useRef<TextInputRef>(null);

  const registeredUsername = route.params?.registeredUsername;
  const registrationSuccess = route.params?.registrationSuccess ?? false;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: registeredUsername ?? '',
      password: '',
    },
  });

  useEffect(() => {
    if (registeredUsername) {
      setValue('username', registeredUsername);
    }
  }, [registeredUsername, setValue]);

  const handleFillDemoAccount = () => {
    setApiError(null);
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
  };

  const onSubmit = async (values: LoginFormValues) => {
    setApiError(null);
    try {
      const response = await login({
        username: values.username,
        password: values.password,
      }).unwrap();

      const accessToken = response.accessToken ?? response.token;
      if (!accessToken) {
        setApiError('Authentication succeeded but no token was returned.');
        return;
      }

      await dispatch(
        completeLogin({
          accessToken,
          user: {
            id: response.id,
            username: response.username,
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            image: response.image,
          },
        }),
      ).unwrap();
    } catch (error) {
      setApiError(
        extractApiErrorMessage(error, 'Invalid username or password. Please try again.'),
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <ThemeToggleButton testID="login-theme-toggle" />
      </View>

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
            <View style={styles.brandHeader}>
              <View style={styles.logoBadge}>
                <Icon name="book-open" size={28} color={colors.textInverse} />
              </View>
              <Text style={styles.title}>Welcome to ReadList</Text>
              <Text style={styles.subtitle}>
                Sign in to discover books and manage your personal reading list.
              </Text>
            </View>

            {registrationSuccess ? (
              <View style={styles.successBanner} accessibilityRole="alert">
                <Icon name="check-circle" size={18} color={colors.success} />
                <Text style={styles.successBannerText}>
                  Account created! DummyJSON simulates registration — sign in with a DummyJSON demo
                  account (e.g. emilys / emilyspass) to explore.
                </Text>
              </View>
            ) : null}

            {apiError ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Icon name="alert-circle" size={18} color={colors.error} />
                <Text style={styles.errorBannerText}>{apiError}</Text>
              </View>
            ) : null}

            <Card style={styles.formCard}>
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    label="Username"
                    placeholder="Enter your username"
                    leftIcon="user"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    error={errors.username?.message}
                    testID="login-username-input"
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
                    placeholder="Enter your password"
                    leftIcon="lock"
                    rightIcon={showPassword ? 'eye-off' : 'eye'}
                    onRightIconPress={() => setShowPassword(prev => !prev)}
                    rightIconAccessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onSubmitEditing={() => {
                      handleSubmit(onSubmit)();
                    }}
                    error={errors.password?.message}
                    testID="login-password-input"
                  />
                )}
              />

              <Button
                title="Sign In"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                fullWidth
                leftIcon="log-in"
                testID="login-submit-button"
              />

              <Button
                title="Fill DummyJSON Demo Credentials"
                onPress={handleFillDemoAccount}
                variant="secondary"
                fullWidth
                leftIcon="key"
                testID="login-demo-button"
              />
            </Card>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>New to ReadList?</Text>
              <Pressable
                onPress={() => navigation.navigate('Register')}
                hitSlop={layout.hitSlop}
                accessibilityRole="button"
                accessibilityLabel="Create an account"
                style={({ pressed }) => [styles.linkButton, pressed && styles.linkButtonPressed]}
                testID="go-to-register-button"
              >
                <Text style={styles.linkText}>Create an account</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
