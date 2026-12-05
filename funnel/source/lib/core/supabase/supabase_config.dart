class SupabaseConfig {
  const SupabaseConfig._();

  static const defaultUrl = 'https://sjpsikugdwchqsdlpase.supabase.co';
  static const defaultAnonKey =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqcHNpa3VnZHdjaHFzZGxwYXNlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMyNzYwNTYsImV4cCI6MjA5ODg1MjA1Nn0.R5JPLo9cEpqcZMvKmHZ4yNNyxY6eWh7IhRPVDTYKpu4';
  static const defaultEmailConfirmationRedirectUrl =
      'https://eureka-apps.fr/confirmation-email.html';
  static const _legacyPlaceholderUrl = 'https://placeholder.supabase.co';
  static const _legacyPlaceholderAnonKey = 'placeholder-anon-key';

  static const url = String.fromEnvironment(
    'SUPABASE_URL',
    defaultValue: defaultUrl,
  );

  static const anonKey = String.fromEnvironment(
    'SUPABASE_ANON_KEY',
    defaultValue: defaultAnonKey,
  );

  static const emailConfirmationRedirectUrl = String.fromEnvironment(
    'SUPABASE_EMAIL_CONFIRMATION_REDIRECT_URL',
    defaultValue: defaultEmailConfirmationRedirectUrl,
  );

  static bool get isConfigured {
    return url != _legacyPlaceholderUrl &&
        anonKey != _legacyPlaceholderAnonKey &&
        url.trim().isNotEmpty &&
        anonKey.trim().isNotEmpty;
  }
}
