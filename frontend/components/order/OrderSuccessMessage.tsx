
"use client";

export function OrderSuccessMessage() {
  return (
    <div className="text-center mb-8">
      <h1 className="text-3xl font-serif mb-2">
        Order confirmed!
      </h1>
      <p className="text-muted-foreground">
        Thank you for your order. Your food is being prepared.
      </p>
    </div>
  );
}