import AnimatedWaves from './AnimatedWaves'

interface BackgroundLayerProps {
    isDark?: boolean
}

export default function BackgroundLayer({ isDark = true }: BackgroundLayerProps) {
    return (
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
            {/* ── Base gradient — linear foundation, no hard edges ── */}
            <div
                className="absolute inset-0"
                style={{
                    background: isDark
                        ? 'linear-gradient(160deg, #060d1b 0%, #040c1a 40%, #030612 100%)'
                        : 'linear-gradient(160deg, #e8efff 0%, #dce8ff 50%, #eef2ff 100%)',
                }}
            />
            {/* ── Left ambient water glow — multi-stop to prevent ring ── */}
            <div
                className="absolute"
                style={{
                    width: '70vw',
                    height: '70vw',
                    maxWidth: 1000,
                    maxHeight: 1000,
                    top: '-20%',
                    left: '-15%',
                    background: isDark
                        ? 'radial-gradient(circle, rgba(30,70,180,0.22) 0%, rgba(20,50,130,0.10) 40%, rgba(10,25,70,0.03) 65%, transparent 80%)'
                        : 'radial-gradient(circle, rgba(130,175,255,0.22) 0%, rgba(100,150,255,0.08) 45%, transparent 75%)',
                    borderRadius: '50%',
                    filter: 'blur(50px)',
                }}
            />
            {/* ── Right ambient accent glow ── */}
            <div
                className="absolute"
                style={{
                    width: '55vw',
                    height: '55vw',
                    maxWidth: 800,
                    maxHeight: 800,
                    bottom: '-15%',
                    right: '-10%',
                    background: isDark
                        ? 'radial-gradient(circle, rgba(37,99,235,0.14) 0%, rgba(20,60,180,0.05) 45%, transparent 70%)'
                        : 'radial-gradient(circle, rgba(100,150,255,0.16) 0%, transparent 65%)',
                    borderRadius: '50%',
                    filter: 'blur(60px)',
                }}
            />
            {/* ── Subtle animated gradient layer ── */}
            <div
                className="absolute inset-0 opacity-20 animated-gradient"
                style={{
                    background: isDark
                        ? 'radial-gradient(ellipse 60% 50% at 20% 50%, rgba(59,130,246,0.12) 0%, transparent 70%), radial-gradient(ellipse 50% 60% at 80% 30%, rgba(37,99,235,0.08) 0%, transparent 70%)'
                        : 'radial-gradient(ellipse 60% 50% at 20% 50%, rgba(59,130,246,0.08) 0%, transparent 70%), radial-gradient(ellipse 50% 60% at 80% 30%, rgba(37,99,235,0.05) 0%, transparent 70%)',
                    backgroundSize: '200% 200%',
                    animation: 'gradientShift 20s ease-in-out infinite',
                }}
            />
            {/* ── Film grain — one fixed layer kills the "flat plastic" glass look
                   far cheaper than per-card noise overlays ── */}
            <div
                className="absolute inset-0 mix-blend-overlay"
                style={{
                    opacity: isDark ? 0.05 : 0.035,
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`,
                }}
            />
            {/* ── Premium Animated SVG Waves ── */}
            <AnimatedWaves isDark={isDark} />
        </div>
    )
}
