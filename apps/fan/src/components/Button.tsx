import { ActivityIndicator, Pressable, Text } from 'react-native';

export function Button({
  label,
  onPress,
  disabled,
  loading,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'outline';
}) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`flex-row items-center justify-center gap-2 rounded-full px-5 py-3.5 ${
        isPrimary ? 'bg-magenta' : 'border border-muted/40'
      } ${disabled || loading ? 'opacity-50' : ''}`}
    >
      {loading ? <ActivityIndicator color={isPrimary ? '#0B0614' : '#F2ECFF'} /> : null}
      <Text className={isPrimary ? 'text-base font-bold text-void' : 'text-base font-semibold text-ivory'}>
        {label}
      </Text>
    </Pressable>
  );
}
