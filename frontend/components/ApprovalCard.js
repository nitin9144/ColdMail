"use client";

import { Check, X, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { glassPanel, whiteButton, ghostButton } from "@/lib/utils";

export default function ApprovalCard({ response, status, loading, onResolve }) {
  const args = response.args || {};
  return (
    <div className={`${glassPanel} max-w-md p-4`}>
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-violet-300" />
        <h3 className="font-semibold">Approval required</h3>
      </div>
      <p className="mt-2 text-xs uppercase tracking-wider text-white/45">{response.toolName}</p>
      <div className="mt-3 space-y-2 text-sm">
        {response.toolName === "send_email" && (
          <>
            <div><span className="text-white/45">To</span><p>{args.to}</p></div>
            <div><span className="text-white/45">Subject</span><p>{args.subject}</p></div>
            <div><span className="text-white/45">Body</span><p className="whitespace-pre-wrap text-white/75">{args.body}</p></div>
          </>
        )}
        {response.toolName === "create_calendar_event" && (
          <>
            <div><span className="text-white/45">Title</span><p>{args.title}</p></div>
            <div><span className="text-white/45">Start</span><p>{args.startTime}</p></div>
            <div><span className="text-white/45">End</span><p>{args.endTime}</p></div>
          </>
        )}
        {response.toolName === "post_instagram" && (
          <>
            {args.imageUrl && <img src={args.imageUrl} alt="Instagram preview" className="max-h-48 w-full rounded-xl object-cover" />}
            <div><span className="text-white/45">Caption</span><p>{args.caption}</p></div>
          </>
        )}
      </div>
      {status ? (
        <div className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs ${status === "approved" ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>
          {status === "approved" ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
          {status === "approved" ? "Approved" : "Rejected"}
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          <Button onClick={() => onResolve(true)} disabled={loading} className={`${whiteButton} h-9 rounded-xl text-xs`}>
            {loading ? "Processing..." : "Approve & Continue"}
          </Button>
          <Button onClick={() => onResolve(false)} disabled={loading} className={`${ghostButton} h-9 rounded-xl text-xs`}>
            Reject
          </Button>
        </div>
      )}
    </div>
  );
}
