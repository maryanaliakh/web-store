import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";
import type { RootState } from "../../store";
import * as selector from "../../selectors/user.ts";

interface ProfileOwnProps {
  isExpanded: boolean;
}

const mapStateToProps = (state: RootState) => ({
  user: selector.selectUser(state),
});

type ProfileProps = ProfileOwnProps & ReturnType<typeof mapStateToProps>;

function Profile({ isExpanded, user }: ProfileProps) {
  const navigate = useNavigate();
  return (
    <button type="button" aria-label="Open administrator profile"
      onClick={() => navigate("/admin/profile")}
      className={`btn rounded-0 border-0 shadow-none text-start d-flex align-items-center w-100 ${isExpanded ? "gap-2 px-2 py-2" : "justify-content-center"}`}>
      <span className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0 bg-light text-secondary"
        style={{ width: 36, height: 36 }}>
        <i className="bi bi-person fs-5" aria-hidden="true" />
      </span>
      {isExpanded && <span className="d-flex flex-column flex-grow-1 overflow-hidden px-1" style={{ minWidth: 0 }}>
        <span className="fw-semibold text-truncate" style={{ fontSize: 12, lineHeight: "17px" }}>{user?.name?.toUpperCase() || "ADMINISTRATOR"}</span>
        <span className="text-secondary text-truncate" style={{ fontSize: 10, lineHeight: "15px" }}>{user?.email || "Administrator"}</span>
      </span>}
    </button>
  );
}

export default connect(mapStateToProps)(Profile);
