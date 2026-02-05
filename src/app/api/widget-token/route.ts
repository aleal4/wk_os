import { authkit, getWorkOS } from "@workos-inc/authkit-nextjs";
import { NextResponse, NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { session } = await authkit(request);

    // Debug logging
    console.log("=== Widget Token Debug ===");
    console.log("Has session:", !!session);
    console.log("Has user:", !!session?.user);
    console.log("User ID:", session?.user?.id);
    console.log("User email:", session?.user?.email);
    console.log("Has organizationId:", !!session?.organizationId);
    console.log("OrganizationId:", session?.organizationId);
    console.log("========================");

    if (!session?.user?.id) {
      return NextResponse.json(
        { 
          error: "Unauthorized - Not signed in",
          details: {
            hasUser: false,
          }
        }, 
        { status: 401 }
      );
    }

    const workos = getWorkOS();
    let organizationId = session?.organizationId;

    // If no organizationId in session, fetch user's organization memberships
    if (!organizationId) {
      console.log("No organizationId in session, fetching user's organizations...");
      try {
        // Get user's organization memberships
        const memberships = await workos.userManagement.listOrganizationMemberships({
          userId: session.user.id,
        });

        console.log("Found memberships:", memberships.data?.length || 0);
        
        if (memberships.data && memberships.data.length > 0) {
          organizationId = memberships.data[0].organizationId;
          console.log("Using organizationId from membership:", organizationId);
        } else {
          return NextResponse.json(
            { 
              error: "No organization found. Please ensure you're part of an organization in WorkOS Dashboard.",
              details: {
                hasUser: true,
                userId: session.user.id,
                userEmail: session.user.email,
                membershipsFound: 0,
              }
            }, 
            { status: 401 }
          );
        }
      } catch (membershipError) {
        console.error("Error fetching memberships:", membershipError);
        return NextResponse.json(
          { 
            error: "Failed to fetch organization memberships",
            details: membershipError instanceof Error ? membershipError.message : String(membershipError)
          },
          { status: 500 }
        );
      }
    }

    const token = await workos.widgets.getToken({
      userId: session.user.id,
      organizationId: organizationId,
      scopes: ["widgets:users-table:manage"],
    });

    return NextResponse.json({ token });
  } catch (error) {
    console.error("Widget token error:", error);
    return NextResponse.json(
      { 
        error: "Failed to generate widget token",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}