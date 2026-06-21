import { View } from 'react-native';

/** Dependency-free daily usage bar chart (works on native + web). */
export function UsageBars({ values, color = '#FF2E97' }: { values: number[]; color?: string }) {
  const max = Math.max(1, ...values);
  return (
    <View className="h-24 flex-row items-end gap-[2px]">
      {values.map((v, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: `${Math.max(4, (v / max) * 100)}%`,
            backgroundColor: color,
            borderRadius: 2,
            opacity: 0.55 + (v / max) * 0.45,
          }}
        />
      ))}
    </View>
  );
}
