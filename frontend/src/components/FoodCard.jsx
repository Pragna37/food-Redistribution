function timeLeft(expiresAt) {

  const diff =
    new Date(expiresAt).getTime() -
    Date.now();

  if (diff <= 0) {
    return "expired";
  }

  const mins =
    Math.floor(diff / 60000);

  if (mins < 60) {
    return `${mins}m left`;
  }

  const h =
    Math.floor(mins / 60);

  const m = mins % 60;

  return `${h}h ${m}m left`;
}

export default function FoodCard({
  item,
  onRequest,
}) {

  const badge =
    item.foodType === "Veg"
      ? "badge-veg"
      : item.foodType === "Non-Veg"
      ? "badge-nonveg"
      : "badge-mixed";

  return (

    <div
      className="card overflow-hidden flex flex-col"
      data-testid={`food-card-${item._id || item.id}`}
    >

      {item.imageUrl && (

        <img
          src={item.imageUrl}
          alt={item.restaurantName}
          className="h-40 w-full object-cover"
        />
      )}

      <div className="p-5 flex-1 flex flex-col">

        <div className="flex items-start justify-between gap-2">

          <div>

            {/* FOOD NAME */}

            <div className="font-display text-xl font-bold">
              {item.foodName}
            </div>

            {/* DONOR NAME */}

            <div className="text-sm font-medium text-bark/70">
              Donor: {item.donorName}
            </div>

            <div className="mt-1 text-sm text-bark/60">
              {item.description}
            </div>

          </div>

          <span className={`badge ${badge}`}>
            {item.foodType}
          </span>

        </div>

        {/* CONTACT DETAILS */}

        <div className="mt-3 rounded-xl bg-sand/60 p-3 text-sm">

          <div>
            📞 {item.donorPhone || "Not available"}
          </div>

          <div className="mt-1 break-all">
            ✉️ {item.donorEmail || "Not available"}
          </div>

        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-bark/70">

          <div className="rounded-lg bg-sand/80 px-2 py-1.5">

            <div className="font-bold text-bark">
              {item.quantityServes}
            </div>

            serves

          </div>

          <div className="rounded-lg bg-sand/80 px-2 py-1.5">

            <div className="font-bold text-bark">
              {item.distanceKm} km
            </div>

            away

          </div>

          <div className="rounded-lg bg-sand/80 px-2 py-1.5">

            <div className="font-bold text-bark">
              {timeLeft(item.expiresAt)}
            </div>

            Expires in

          </div>

        </div>

        <div className="mt-4 text-xs text-bark/60">

          Pickup: {item.pickupWindow}

        </div>

        <button
          className="btn btn-primary mt-4"
          onClick={() => onRequest(item)}
          data-testid={`request-button-${item._id || item.id}`}
        >
          Request food
        </button>

      </div>
    </div>
  );
}