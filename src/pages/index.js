import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import SearchBar from '@theme/SearchBar';
import catalog from '../data/catalog.json';

const SHOWN = 6;

export default function Home() {
  return (
    <Layout title="Home" description="Courtpath help articles">
      <header className="homeHero">
        <h1>How can we help?</h1>
        <p>Search by topic or paste the error message you received.</p>
        <div className="homeSearch"><SearchBar /></div>
      </header>
      <main className="container homeGrid">
        {catalog.map((category) => (
          <section key={category.link}>
            <h2><Link to={category.link}>{category.title}</Link></h2>
            <ul>
              {category.articles.slice(0, SHOWN).map((article) => (
                <li key={article.link}><Link to={article.link}>{article.title}</Link></li>
              ))}
            </ul>
            {category.articles.length > SHOWN && (
              <Link className="homeMore" to={category.link}>View all {category.articles.length} articles →</Link>
            )}
          </section>
        ))}
      </main>
    </Layout>
  );
}
