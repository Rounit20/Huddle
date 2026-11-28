"use client";
import LoadingComponent from "@/app/loading";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AlertEl from "./components/AlertEl";
import { useCreds } from "@/hooks/useCreds";
import { socket } from "@/lib/socket";
import NotFoundUser from "@/components/not-found-user";
import Footer from "@/components/Footer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBell } from "@fortawesome/free-solid-svg-icons";

const JoinRequests = () => {
  const { user, isLoading } = useCreds();
  const [loading, setLoading] = useState(isLoading);
  const [reqs, setReqs] = useState([]);

  useEffect(() => {
    if (user) {
      socket.emit("get_join_alerts", { userId: user.id });
      socket.on("get_alerts", ({ data }) => {
        setReqs([...data]);
        setLoading(false);
      });
    }

    return () => {
      socket.off("get_alerts");
    };
  }, [user]);

  if (user === null) {
    return (
      <div about="join requests" className="w-screen h-screen">
        <NotFoundUser />
      </div>
    );
  }

  const handleAccept = (
    message,
    senderName,
    senderId,
    teamId,
    recieverName,
    recieverId,
    reqId
  ) => {
    let tId = toast.loading("Please wait...");

    const data = {
      message,
      senderName,
      senderId,
      teamId,
      recieverName,
      recieverId,
      reqId,
    };

    socket.emit("accept-alert", { ...data });
    socket.on("accept-alert", (resp) => {
      if (resp.status === 200) {
        toast.update(tId, {
          render: "Accepted!",
          type: "success",
          isLoading: false,
          autoClose: 1500,
        });
      } else {
        toast.update(tId, {
          render: resp.message,
          type: "error",
          isLoading: false,
          autoClose: 1500,
        });
      }
    });
  };

  const handleReject = (reqId) => {
    const data = { reqId, myId: user.id };
    let tId = toast.loading("Please wait...");

    socket.emit("reject-alert", { ...data });
    socket.on("reject-alert", (resp) => {
      if (resp.status === 200) {
        toast.update(tId, {
          render: "Rejected!",
          type: "error",
          isLoading: false,
          autoClose: 1500,
        });
      } else {
        toast.update(tId, {
          render: "Something went wrong!",
          type: "error",
          isLoading: false,
          autoClose: 1500,
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between" style={{ backgroundColor: "#0A0A0A" }}>
      {loading ? (
        <div about="join requests" className="w-full py-20">
          <LoadingComponent />
        </div>
      ) : (
        <div className="max-w-4xl mx-auto px-6 py-12 w-full">
          <div className="text-center mb-10">
            <span
              className="text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-sm border mb-3 inline-block"
              style={{ color: "#E8001D", borderColor: "rgba(232,0,29,0.3)", backgroundColor: "rgba(232,0,29,0.05)" }}
            >
              <FontAwesomeIcon icon={faBell} className="mr-1 text-[10px]" />
              Notifications
            </span>
            <h1
              className="text-3xl md:text-4xl font-bold text-white mt-1"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Join Requests
            </h1>
            <p className="text-sm mt-2" style={{ color: "#A0A0A0" }}>
              Manage requests from teammates who want to join your teams.
            </p>
          </div>

          {reqs.length !== 0 ? (
            <div className="flex flex-col gap-4">
              {reqs.map((r, i) => (
                <AlertEl
                  key={i}
                  index={i}
                  r={r}
                  handleAccept={handleAccept}
                  handleReject={handleReject}
                />
              ))}
            </div>
          ) : (
            <div
              className="p-12 rounded-lg text-center"
              style={{ backgroundColor: "#111111", border: "1px solid #2A2A2A" }}
            >
              <FontAwesomeIcon icon={faBell} className="text-3xl mb-3" style={{ color: "#5A5A5A" }} />
              <p className="text-base font-medium text-white mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                No Join Requests
              </p>
              <p className="text-xs" style={{ color: "#5A5A5A" }}>
                When someone asks to join your team, their request will show up here.
              </p>
            </div>
          )}
        </div>
      )}
      <Footer />
    </div>
  );
};

export default JoinRequests;
