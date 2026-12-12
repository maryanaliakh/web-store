import { useStoreConfig } from "../../../common/StoreConfig";
import { useShopContent, useSeo, ContentBanner } from "../components/content/Content";
import { useEffect } from "react";
import { connect } from "react-redux";
import type { Action, ThunkDispatch } from "@reduxjs/toolkit";
import type { RootState } from "../store";
import * as thunk from "../thunks/product.ts";
import { fetchProductFilterOptionsThunk } from "../thunks/product.ts";
import Header from "../components/Header.tsx";
import Footer from "../components/Footer.tsx";
import { ProductsCarouselComponent } from "../components/product/ProductsCarousel.tsx";
import { CollectionComponent } from "../components/home/Collections.tsx";
import { CategoriesComponent } from "../components/home/Categories.tsx";

const mapStateToProps = (state: RootState) => ({
  products: state.product.data,
  options: state.productFilterOptions,
});

const mapDispatchToProps = (dispatch: ThunkDispatch<RootState, void, Action>) => ({
  onFetch: () => dispatch(thunk.fetchProductsThunk()),
  onFetchFilterOptions: () => dispatch(fetchProductFilterOptionsThunk()),
});

type HomeProps = ReturnType<typeof mapStateToProps> & ReturnType<typeof mapDispatchToProps>;

function Home({ onFetch, onFetchFilterOptions }: HomeProps) {
  const { store_name } = useStoreConfig();
  const { rows } = useShopContent();
  const seo = rows?.find((r) => r.kind === "seo" && r.slug === "home");
  useSeo(seo?.seo_title || seo?.title || store_name, seo?.seo_description || seo?.body);
  useEffect(() => {
    onFetch();
  }, [onFetch]);

  useEffect(() => {
    onFetchFilterOptions();
  }, [onFetchFilterOptions]);

  return (
    <div className="d-flex flex-column min-vh-100 bg-white text-dark">
      <Header />

      <main>
        {rows === null ? (
          <>
            <CollectionComponent />
            <CategoriesComponent />
            <ProductsCarouselComponent page="home" />
          </>
        ) : (
          rows
            .filter((r) => r.kind === "banner" || (r.kind === "block" && r.slug !== "newsletter"))
            .map((r) =>
              r.kind === "banner" ? (
                <ContentBanner key={r.id} row={r} />
              ) : (
                <section key={r.id}>
                  {r.title && <h2 className="container text-center pt-3">{r.title}</h2>}
                  {r.body && <p className="container py-2">{r.body}</p>}
                  {r.slug === "collections" ? (
                    <CollectionComponent />
                  ) : r.slug === "categories" ? (
                    <CategoriesComponent />
                  ) : r.slug === "products" ? (
                    <ProductsCarouselComponent page="home" />
                  ) : null}
                </section>
              )
            )
        )}
      </main>

      <Footer />
    </div>
  );
}

export const HomeContainer = connect(mapStateToProps, mapDispatchToProps)(Home);
