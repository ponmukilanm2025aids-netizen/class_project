
import { useEffect, useState } from "react";
import API from "../components/formschema/api";

const getInitials = (name) => {
  if (!name) return "U";

  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
};

const formatDate = (date) => {
  if (!date) return "Recently";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const Teams = () => {
  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // ==============================
  // STATES
  // ==============================

  const [email, setEmail] = useState("");
  const [searchUser, setSearchUser] = useState(null);

  const [requests, setRequests] = useState([]);
  const [team, setTeam] = useState(null);

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  const [sendingRequest, setSendingRequest] = useState(false);
  const [processingRequest, setProcessingRequest] = useState("");

  const [searchError, setSearchError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // ==============================
  // GET RECEIVED REQUESTS
  // ==============================

  const fetchRequests = async () => {
    try {
      const response = await API.get(
        "/api/teams/requests",
        config
      );

      setRequests(response.data.requests || []);
    } catch (error) {
      console.log("Fetch requests error:", error);
    }
  };

  // ==============================
  // GET MY TEAM
  // ==============================

  const fetchMyTeam = async () => {
    try {
      const response = await API.get(
        "/api/teams/my-team",
        config
      );

      setTeam(response.data.team || null);
    } catch (error) {
      if (error.response?.status === 404) {
        setTeam(null);
      } else {
        console.log("Fetch team error:", error);
      }
    }
  };

  // ==============================
  // LOAD PAGE DATA
  // ==============================

  const loadPageData = async () => {
    setLoading(true);

    await Promise.all([
      fetchRequests(),
      fetchMyTeam(),
    ]);

    setLoading(false);
  };

  useEffect(() => {
    loadPageData();
  }, []);

  // ==============================
  // SEARCH MEMBER
  // ==============================

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setSearchError("Please enter an email address");
      return;
    }

    try {
      setSearching(true);
      setSearchError("");
      setSuccessMessage("");
      setSearchUser(null);

      const response = await API.get(
        "/api/teams/search",
        {
          ...config,
          params: {
            email: email.trim(),
          },
        }
      );

      setSearchUser(response.data.user);

    } catch (error) {
      setSearchError(
        error.response?.data?.message ||
        "Unable to search member"
      );
    } finally {
      setSearching(false);
    }
  };

  // ==============================
  // SEND TEAM REQUEST
  // ==============================

  const handleSendRequest = async () => {
    if (!searchUser) return;

    try {
      setSendingRequest(true);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await API.post(
        "/api/teams/request",
        {
          receiverId: searchUser._id,
        },
        config
      );

      setSuccessMessage(
        response.data.message ||
        "Team invitation sent successfully"
      );

      setSearchUser(null);
      setEmail("");

      await fetchMyTeam();

    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
        "Unable to send team request"
      );
    } finally {
      setSendingRequest(false);
    }
  };

  // ==============================
  // ACCEPT TEAM REQUEST
  // ==============================

  const handleAcceptRequest = async (requestId) => {
    try {
      setProcessingRequest(requestId);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await API.patch(
        `/api/teams/requests/${requestId}/accept`,
        {},
        config
      );

      setSuccessMessage(
        response.data.message ||
        "Invitation accepted successfully"
      );

      await Promise.all([
        fetchRequests(),
        fetchMyTeam(),
      ]);

    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
        "Unable to accept invitation"
      );
    } finally {
      setProcessingRequest("");
    }
  };

  // ==============================
  // REJECT TEAM REQUEST
  // ==============================

  const handleRejectRequest = async (requestId) => {
    try {
      setProcessingRequest(requestId);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await API.patch(
        `/api/teams/requests/${requestId}/reject`,
        {},
        config
      );

      setSuccessMessage(
        response.data.message ||
        "Invitation rejected successfully"
      );

      await fetchRequests();

    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
        "Unable to reject invitation"
      );
    } finally {
      setProcessingRequest("");
    }
  };

  // ==============================
  // LOADING SCREEN
  // ==============================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-500">
            Loading teams...
          </p>
        </div>
      </div>
    );
  }

  // ==============================
  // MAIN UI
  // ==============================

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* PAGE HEADER */}

      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
            Teams
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Find members, manage invitations and collaborate with your team.
          </p>
        </div>

        <button
          onClick={loadPageData}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
        >
          ↻ Refresh
        </button>

      </div>

      {/* NOTIFICATIONS */}

      {successMessage && (
        <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {/* STAT CARDS */}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Team Members
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-800">
                {team?.members?.length || 0}
              </h2>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-2xl">
              👥
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Pending Invitations
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-800">
                {requests.length}
              </h2>
            </div>

            <div className="rounded-lg bg-yellow-100 p-3 text-2xl">
              ✉️
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Team Status
              </p>

              <h2 className="mt-2 text-xl font-bold text-gray-800">
                {team ? "Active" : "Not Joined"}
              </h2>
            </div>

            <div className="rounded-lg bg-green-100 p-3 text-2xl">
              🤝
            </div>
          </div>
        </div>

      </div>

      {/* SEARCH MEMBERS */}

      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-800">
            Find Team Members
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Search registered members using their email address.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 sm:flex-row"
        >

          <input
            type="email"
            placeholder="Enter member email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            required
          />

          <button
            type="submit"
            disabled={searching}
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {searching ? "Searching..." : "Search"}
          </button>

        </form>

        {/* SEARCH ERROR */}

        {searchError && (
          <p className="mt-3 text-sm text-red-600">
            {searchError}
          </p>
        )}

        {/* SEARCH RESULT */}

        {searchUser && (
          <div className="mt-5 flex flex-col gap-4 rounded-lg border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                {getInitials(searchUser.name)}
              </div>

              <div>
                <h3 className="font-semibold text-gray-800">
                  {searchUser.name}
                </h3>

                <p className="text-sm text-gray-500">
                  {searchUser.email}
                </p>
              </div>

            </div>

            <button
              onClick={handleSendRequest}
              disabled={sendingRequest}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sendingRequest
                ? "Sending..."
                : "＋ Add to Team"}
            </button>

          </div>
        )}

      </div>

      {/* RECEIVED TEAM REQUESTS */}

      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-5 flex items-center justify-between">

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Team Invitations
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Invitations received from other members.
            </p>
          </div>

          <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
            {requests.length} Pending
          </span>

        </div>

        {requests.length === 0 ? (

          <div className="rounded-lg border border-dashed border-gray-300 py-10 text-center">
            <div className="mb-2 text-3xl">📭</div>

            <p className="font-medium text-gray-700">
              No pending invitations
            </p>

            <p className="mt-1 text-sm text-gray-500">
              New team invitations will appear here.
            </p>
          </div>

        ) : (

          <div className="space-y-4">

            {requests.map((request) => (

              <div
                key={request._id}
                className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between"
              >

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700">
                    {getInitials(request.sender?.name)}
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {request.sender?.name || "Unknown member"}
                    </h3>

                    <p className="text-sm text-gray-500">
                      {request.sender?.email}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Team: {request.team?.teamName || "Team"}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Received: {formatDate(request.createdAt)}
                    </p>
                  </div>

                </div>

                <div className="flex gap-2">

                  <button
                    onClick={() =>
                      handleAcceptRequest(request._id)
                    }
                    disabled={processingRequest === request._id}
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {processingRequest === request._id
                      ? "Please wait..."
                      : "Accept"}
                  </button>

                  <button
                    onClick={() =>
                      handleRejectRequest(request._id)
                    }
                    disabled={processingRequest === request._id}
                    className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    Reject
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* MY TEAM */}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              My Team
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View your team and its members.
            </p>
          </div>

          {team && (
            <span className="w-fit rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
              Active Team
            </span>
          )}

        </div>

        {!team ? (

          <div className="rounded-lg border border-dashed border-gray-300 py-12 text-center">

            <div className="mb-3 text-4xl">
              👥
            </div>

            <h3 className="font-semibold text-gray-700">
              You are not part of a team yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Search for members and send an invitation to start your team.
            </p>

          </div>

        ) : (

          <div>

            {/* TEAM INFORMATION */}

            <div className="mb-6 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white">

              <p className="text-sm text-blue-100">
                Team Name
              </p>

              <h3 className="mt-1 text-2xl font-bold">
                {team.teamName}
              </h3>

              <div className="mt-4 flex flex-wrap gap-5 text-sm">

                <p>
                  👥 {team.members?.length || 0} Members
                </p>

                <p>
                  📅 Created {formatDate(team.createdAt)}
                </p>

              </div>

            </div>

            {/* TEAM CREATOR */}

            <div className="mb-5">
              <p className="text-sm font-semibold text-gray-700">
                Team Admin
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {team.createdBy?.name || "Team Creator"}
              </p>
            </div>

            {/* MEMBERS */}

            <h3 className="mb-4 font-semibold text-gray-800">
              Team Members
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {team.members?.map((member) => (

                <div
                  key={member._id}
                  className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-blue-300 hover:shadow-sm"
                >

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                    {getInitials(member.name)}
                  </div>

                  <div className="min-w-0">
                    <h4 className="truncate font-semibold text-gray-800">
                      {member.name}
                    </h4>

                    <p className="truncate text-sm text-gray-500">
                      {member.email}
                    </p>

                    {String(team.createdBy?._id || team.createdBy) ===
                      String(member._id) && (
                      <span className="mt-1 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                        Admin
                      </span>
                    )}

                  </div>

                </div>

              ))}

            </div>

          </div>

        )}

      </div>

    </div>
  );
};

export default Teams;

