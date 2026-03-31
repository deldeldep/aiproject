import { TravelContext } from "../App";
import React, { useState, useContext, useEffect, useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { fetchPlaceImage } from "../api/unsplashApi";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "../styles/Home.scss";
import { Pagination, Navigation, Autoplay } from "swiper/modules";
import { Link } from "react-router-dom";

const Home = () => {
  const { places, loading } = useContext(TravelContext);
  const [images, setImages] = useState({});

  useEffect(() => {
    if (!places || places.length === 0) return;

    const loadImages = async () => {
      const results = await Promise.all(
        places.map(async (place) => {
          const name = place?.properties?.name;
          if (!name) return null;

          try {
            const image = await fetchPlaceImage(name);
            return [name, image];
          } catch (error) {
            return [name, "/img/no-image.jpg"];
          }
        })
      );

      const imageMap = Object.fromEntries(results.filter(Boolean));
      setImages(imageMap);
    };

    loadImages();
  }, [places]);

  const circlePlaces = useMemo(() => {
    return Array.isArray(places) ? places.slice(0, 7) : [];
  }, [places]);

  const recommendPlaces = useMemo(() => {
    return Array.isArray(places) ? places.slice(0, 5) : [];
  }, [places]);

  const morePlaces = useMemo(() => {
    return Array.isArray(places) ? places.slice(5, 13) : [];
  }, [places]);

  if (loading || !Array.isArray(places)) {
    return <p className="home-loading">로딩중...</p>;
  }

  return (
    <main className="home">
      <section className="hero">
        <Swiper
          pagination={{ clickable: true }}
          autoplay={{
            delay: 2800,
            disableOnInteraction: false,
          }}
          loop={true}
          navigation={true}
          modules={[Pagination, Navigation, Autoplay]}
          className="heroSwiper"
        >
          <SwiperSlide>
            <div className="hero-slide">
              <img src="/img/main01.jpg" alt="메인 배너 1" />
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className="hero-slide">
              <img src="/img/main02.jpg" alt="메인 배너 2" />
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className="hero-slide">
              <img src="/img/main03.jpg" alt="메인 배너 3" />
            </div>
          </SwiperSlide>
        </Swiper>

        <div className="hero-overlay">
          <p className="hero-subtitle">여행 계획을 더 쉽고 스마트하게</p>
          <h1>
            국내 여행의 모든 것,
            <br />
            TripMate에서 시작하세요
          </h1>

          <div className="hero-search">
            <input type="text" placeholder="어디로 떠나고 싶으신가요?" />
            <button type="button">검색</button>
          </div>
        </div>
      </section>

      <section className="circle-section inner">
        <h2>인기 여행지</h2>
        <ul className="circle-list">
          {circlePlaces.map((item) => {
            const name = item.properties.name;
            return (
              <li key={item.properties.place_id}>
                <Link to={`/explore/detail?pid=${item.properties.place_id}`}>
                  <div className="circle-thumb">
                    <img src={images[name] || "/img/no-image.jpg"} alt={name} />
                  </div>
                  <span>{name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="recommend-section inner">
        <div className="section-head">
          <h2>추천 여행지</h2>
          <Link to="/explore" className="more-link">
            전체보기
          </Link>
        </div>

        <ul className="recommend-list">
          {recommendPlaces.map((item, index) => {
            const name = item.properties.name;
            return (
              <li key={item.properties.place_id} className="recommend-card">
                <Link to={`/explore/detail?pid=${item.properties.place_id}`}>
                  <div className="card-thumb">
                    <img src={images[name] || "/img/no-image.jpg"} alt={name} />
                    <span className="badge">추천 {index + 1}</span>
                  </div>

                  <div className="card-body">
                    <p className="card-category">TRAVEL SPOT</p>
                    <h3>{name}</h3>
                    <p className="card-desc">
                      {item.properties.formatted ||
                        item.properties.address_line2 ||
                        "아름다운 풍경과 특별한 분위기를 즐길 수 있는 여행지"}
                    </p>
                    <strong className="card-price">지금 둘러보기</strong>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="grid-section inner">
        <div className="section-head">
          <h2>지금 많이 찾는 장소</h2>
          <Link to="/explore" className="more-link">
            더보기
          </Link>
        </div>

        <ul className="grid-list">
          {morePlaces.map((item) => {
            const name = item.properties.name;
            return (
              <li key={item.properties.place_id} className="grid-card">
                <Link to={`/explore/detail?pid=${item.properties.place_id}`}>
                  <div className="grid-thumb">
                    <img src={images[name] || "/img/no-image.jpg"} alt={name} />
                  </div>
                  <div className="grid-body">
                    <h3>{name}</h3>
                    <p>
                      {item.properties.opening_hours ||
                        "운영 정보는 상세 페이지에서 확인해 주세요."}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
};

export default Home;