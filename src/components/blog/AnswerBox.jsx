import React from "react";

// MDX wraps the answer text in its own paragraph, so the body is a <div>:
// a <p> inside a <p> is invalid HTML and breaks hydration of the article.
const AnswerBox = ({ children }) => (
  <div className="border-2 border-black rounded-2xl bg-blush p-5 md:p-6 my-6">
    <div className="text-[11px] font-black uppercase tracking-widest text-coral mb-2">
      The short answer
    </div>
    <div className="text-sm md:text-base font-semibold text-ink leading-relaxed [&>p]:m-0">
      {children}
    </div>
  </div>
);

export default AnswerBox;
