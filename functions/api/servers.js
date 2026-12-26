
export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const placeId = url.searchParams.get("placeId");
  const cursor = url.searchParams.get("cursor");

  if (!placeId || !/^\d+$/.test(placeId)) {
    return Response.json(
      { error: "Invalid Roblox Place ID." },
      { status: 400 }
    );
  }

  const params = new URLSearchParams({
    sortOrder: "Desc",
    limit: "100"
  });

  if (cursor) params.set("cursor", cursor);

  try {
    const endpoint =
      `https://games.roblox.com/v1/games/${placeId}/servers/Public?${params}`;

    const upstream = await fetch(endpoint, {
      headers: { Accept: "application/json" }
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      return Response.json({
        error: data.errors?.[0]?.message ||
          `Roblox returned status ${upstream.status}.`
      }, { status: upstream.status });
    }

    return Response.json({
      data: (data.data || []).map(server => ({
        id: server.id,
        playing: server.playing,
        maxPlayers: server.maxPlayers
      })),
      nextPageCursor: data.nextPageCursor || null
    }, {
      headers: {
        "Cache-Control": "public, max-age=15"
      }
    });

  } catch {
    return Response.json({
      error: "Could not connect to Roblox. Try again later."
    }, { status: 502 });
  }
}
