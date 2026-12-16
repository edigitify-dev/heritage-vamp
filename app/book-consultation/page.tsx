import Nav from "../../components/Nav";
import Footer from "../../components/Footer";
import QuoteForm from "../../components/QuoteForm";
export default function Page() {
  return (
    <>
      <Nav />
      <QuoteForm title="Book a consultation" />
      <Footer cta={false} />
    </>
  );
}
