import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <p>
        &copy; {new Date().getFullYear()} KnowledgeExchange &mdash;{' '}
        <Link to="/">Home</Link> &middot;{' '}
        <Link to="/tags/java">Tags</Link> &middot;{' '}
        <Link to="/ask">Ask a Question</Link>
      </p>
      <p style={{ marginTop: 6 }}>Built with Spring Boot &amp; React</p>
    </footer>
  );
}

export default Footer;
