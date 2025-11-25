import Page from "@/app/games/[game_id]/page";

export default function AdminPage() {
    return (
        <Page isAdmin={"/admin"}/>
    );
}