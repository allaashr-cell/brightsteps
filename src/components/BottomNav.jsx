import { NavLink, useLocation } from 'react-router-dom'
import { Home, Sparkles, Gamepad2, Trophy, TrendingUp } from 'lucide-react'

const tabs = [
  { to: '/', icon: Home, label: 'Home', color: '#3B9EEA' },
  { to: '/smart', icon: Sparkles, label: 'Smart', color: '#A855F7' },
  { to: '/games', icon: Gamepad2, label: 'Games', color: '#EC4899' },
  { to: '/rewards', icon: Trophy, label: 'Rewards', color: '#F2922E' },
  { to: '/track', icon: TrendingUp, label: 'Track', color: '#2FB85C' },
]

export default function BottomNav() {
  const loc = useLocation()
  // hide on immersive lesson / quiz / daily screens
  if (/^\/(lesson|quiz|daily)/.test(loc.pathname)) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-blue-100 pb-[env(safe-area-inset-bottom,0px)] soft-shadow">
      <div className="flex items-stretch justify-around px-2 pt-2 pb-1.5 max-w-md mx-auto">
        {tabs.map(({ to, icon: Icon, label, color }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="flex-1 flex flex-col items-center gap-1 py-1.5 rounded-2xl"
          >
            {({ isActive }) => (
              <>
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center transition-all"
                  style={{
                    background: isActive ? color : 'transparent',
                    color: isActive ? '#fff' : '#9aa7b8',
                    transform: isActive ? 'translateY(-2px)' : 'none',
                    boxShadow: isActive ? `0 8px 16px -6px ${color}` : 'none',
                  }}
                >
                  <Icon size={22} strokeWidth={2.4} />
                </div>
                <span
                  className="text-[11px] font-semibold"
                  style={{ color: isActive ? color : '#9aa7b8' }}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
