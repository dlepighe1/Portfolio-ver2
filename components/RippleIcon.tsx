import React from 'react';

interface RippleIconProps {
    icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
    color: string;
}

export function RippleIcon({ icon: Icon, color }: RippleIconProps) {
    return (
        <div className="relative flex items-center justify-center flex-shrink-0" style={{ width: 52, height: 52 }}>
            {/* Elegant half-arcs instead of full circles */}
            {[50, 40, 30].map((size, i) => (
                <span
                    key={size}
                    className="absolute rounded-full border border-solid"
                    style={{
                        width: size,
                        height: size,
                        borderTopColor: color,
                        borderRightColor: i % 2 === 0 ? color : 'transparent',
                        borderBottomColor: i % 2 !== 0 ? color : 'transparent',
                        borderLeftColor: 'transparent',
                        opacity: 0.15 + i * 0.1,
                        transform: `rotate(${i * 45}deg)`,
                    }}
                />
            ))}
            <span
                className="relative z-10 flex items-center justify-center w-8 h-8 rounded-full"
                style={{ background: `${color}11`, border: `1px solid ${color}44`, color }}
            >
                <Icon className="w-4 h-4" />
            </span>
        </div>
    )
}
