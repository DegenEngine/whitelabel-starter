import { verifyPrivyIdToken } from "@/app/lib/privy"
import { getOrImportUser } from "@/app/service/userImportService"
import { User } from "@privy-io/server-auth"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
	try {
		const privyIdToken = request.cookies.get('privy-id-token')?.value;
		if (!privyIdToken) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
		}

		// verify id token is valid
		const privyUser = await verifyPrivyIdToken(privyIdToken)
		if (!privyUser) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
		}

		// get user
		let user: User | null = null

		if (privyUser) {
			user = await getOrImportUser(privyUser.id)
		}

		if (!user) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
		}

		return NextResponse.json(user, { status: 200 })
	} catch (error) {
		console.error('Error fetching user:', error);
		return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
	}
}