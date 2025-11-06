import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

/**
 * GET /api/user - Holt den aktuell eingeloggten User
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Hier könnte man zusätzliche Daten von der VfL.ID API holen
    // const accessToken = (session as any).accessToken;
    // const api = new VflAPI(accessToken);
    // const userData = await api.getUserInfo();

    return NextResponse.json({
      user: session.user,
    });
  } catch (error) {
    console.error("Error in /api/user:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/user - Aktualisiert User-Daten
 */
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();

    // Hier würde die Integration mit VfL.ID API kommen
    // const accessToken = (session as any).accessToken;
    // const api = new VflAPI(accessToken);
    // const userId = (session.user as any).id;
    // const updatedUser = await api.updateUser(userId, body);

    // Für jetzt: Mock-Response
    return NextResponse.json({
      success: true,
      message: "User data updated successfully",
      data: body,
    });
  } catch (error) {
    console.error("Error in PUT /api/user:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
