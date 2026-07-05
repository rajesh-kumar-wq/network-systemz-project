const steps = [
  { key: "checkout", label: "Checkout" },
  { key: "address", label: "Address" },
  { key: "payment", label: "Payment" },
];

export default function CheckoutSteps({ active }) {
  const activeIndex = steps.findIndex((step) => step.key === active);

  return (
    <div className="checkout-steps" aria-label="Checkout progress">
      {steps.map((step, index) => (
        <div
          key={step.key}
          className={`checkout-step ${index <= activeIndex ? "checkout-step--active" : ""}`}
        >
          <span>{index + 1}</span>
          <strong>{step.label}</strong>
        </div>
      ))}
    </div>
  );
}
