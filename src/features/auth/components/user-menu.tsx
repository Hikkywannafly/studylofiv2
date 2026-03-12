"use client";

import {
  BarChart3,
  ChevronRight,
  LogOut,
  Settings,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { GlassButton } from "@/components/primitives";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthActions } from "@/features/auth/hooks/use-auth-actions";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useUIStore } from "@/hooks/use-ui-store";

export function UserMenu() {
  const { user, profile } = useAuthStore();
  const { toggleStatsModal, toggleTimerSettings, toggleProfile } = useUIStore();
  const { signOut } = useAuthActions();

  if (!user) return null;

  const displayName = profile?.nickname ?? user.email?.split("@")[0] ?? "User";
  const initial = displayName[0]?.toUpperCase() ?? "U";

  async function handleSignOut() {
    await signOut();
    toast.success("Signed out successfully");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <GlassButton title="Account" aria-label="Account">
          <span className="font-semibold text-xs">{initial}</span>
        </GlassButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        side="top"
        sideOffset={10}
        className="'rounded-xl w-56 bg-black/90 p-1 text-white shadow-2xl backdrop-blur-xl"
      >
        {/* Username header */}
        <div className="px-3 py-2.5">
          <p className="font-semibold text-sm text-white">{displayName}</p>
          {user.email && (
            <p className="mt-0.5 truncate text-white/40 text-xs">
              {user.email}
            </p>
          )}
        </div>

        <DropdownMenuSeparator className="bg-white/10" />

        <MenuRow
          icon={<User className="size-4" />}
          label="Profile"
          onClick={toggleProfile}
        />

        <MenuRow
          icon={<BarChart3 className="size-4" />}
          label="Statistics"
          onClick={toggleStatsModal}
        />

        <MenuRow
          icon={<Settings className="size-4" />}
          label="App Settings"
          onClick={toggleTimerSettings}
        />

        <MenuRow
          icon={<Users className="size-4" />}
          label="Manage Friends"
          disabled
        />

        <DropdownMenuSeparator className="bg-white/10" />

        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            handleSignOut();
          }}
          className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white"
        >
          <LogOut className="size-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface MenuRowProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}

function MenuRow({ icon, label, onClick, disabled }: MenuRowProps) {
  return (
    <DropdownMenuItem
      onClick={onClick}
      disabled={disabled}
      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white disabled:cursor-default disabled:opacity-40"
    >
      {icon}
      <span className="flex-1">{label}</span>
      {!disabled && <ChevronRight className="size-3.5 text-white/30" />}
    </DropdownMenuItem>
  );
}
