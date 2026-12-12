import type { User } from "../../store/user/types.ts";

type Props = { user: User | null };

function MyPersonalData({ user }: Props) {
  return (
    <div className="pt-3">
      <div className="flex-grow-1">
        <div className="pb-2">
          <small>Full name</small>
          <div className="pt-1 small">{user?.name?.toUpperCase() || "—"}</div>
        </div>

        <div className="py-3">
          <small>Email address</small>
          <div className="pt-1 small">{user?.email?.toUpperCase() || "—"}</div>
        </div>

        <div className="pt-2">
          <small>Phone number</small>
          <div className="pt-1 small">{user?.phone || "—"}</div>
        </div>
      </div>
    </div>
  );
}

export default MyPersonalData;
