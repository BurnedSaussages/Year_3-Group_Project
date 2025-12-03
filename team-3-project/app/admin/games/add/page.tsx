import {getCategories, getTags} from '@/app/lib/data'
import AddGame from '@/components/admin/addGame'
import styles from '../../../../styles/admin-game-form.module.css'
import {JSX} from "react";
import {Metadata} from "next";

export const metadata: Metadata = {
    title: "Add Game form",
};

/**
 * Add Game Page
 *
 * Page for admin to add new games using the Add Game form.
 *
 * https://legacy.reactjs.org/docs/introducing-jsx.html
 *
 * @returns {Promise<JSX.Element>} The add game page
 */
export default async function Page(): Promise<JSX.Element> {
    // Fetch categories server-side
    const categories = await getCategories()
    const tags = await getTags()


    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Add New Game</h1>
            <AddGame categories={categories} tags={tags} />
        </main>
    )
}