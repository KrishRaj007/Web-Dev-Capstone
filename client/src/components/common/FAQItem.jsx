import { useId, useState } from 'react';

export default function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  const answerId = useId();
  return <div className="faq-item">
    <h3><button type="button" aria-expanded={open} aria-controls={answerId} onClick={() => setOpen((value) => !value)} className="faq-toggle">{question}<span aria-hidden="true">{open ? '−' : '+'}</span></button></h3>
    {open && <div id={answerId} className="faq-answer">{answer}</div>}
  </div>;
}
