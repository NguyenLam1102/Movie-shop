import React, { useState, useEffect } from 'react';
import CommentFormEp from '../../components/CommentFormEp/CommentFormEp';
import Footer from '../../components/Footer/Footer';
import Header from '../../components/Header/Header';
import VideoPlayer from '../../components/VideoPlayer/VideoPlayer';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './EpMovie.css';
import { useAuth } from '../../services/authService';

const EpMovie = () => {
  const { id } = useParams(); // epId
  const { isAuthenticated, user } = useAuth();

  const [showFullDescription, setShowFullDescription] = useState(false);
  const [comments, setComments] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [views, setViews] = useState('');
  const [episode, setEpisode] = useState([]); // list episodes of the same movie
  const [epDetail, setEpDetail] = useState(null); // detail of current episode

  const toggleDescription = () => setShowFullDescription(!showFullDescription);

  // 1) Lấy chi tiết tập + comment theo epId
  useEffect(() => {
    if (!id) return;

    const fetchDetail = async () => {
      try {
        const res = await axios.get(`http://localhost:1412/api/admin/episode/getbyid/${id}`);
        setEpDetail(res.data);
        formatViews(res.data.views);
      } catch (err) {
        console.error('fetchDetail error:', err.response?.data || err.message);
      }
    };

    const fetchComments = async (page) => {
      try {
        const res = await axios.get(
          `http://localhost:1412/api/user/comment/episode/byep/${id}?page=${page}&limit=10`
        );
        setComments(res.data.listResult || []);
        setTotalPages(res.data.totalPage || 1);
      } catch (err) {
        console.error('fetchComments error:', err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
    fetchComments(currentPage);
  }, [id, currentPage]);

  // 2) Khi đã có movieId từ epDetail, mới gọi danh sách tập theo movie
  useEffect(() => {
    const movieId = epDetail?.movie?.id || epDetail?.movieId;
    if (!movieId) return; // tránh gọi khi chưa có id

    const fetchEpisodesByMovie = async () => {
      try {
        const res = await axios.get(
          `http://localhost:1412/api/admin/episode/getBymovie/all/${movieId}`
        );
        setEpisode(res.data.listResult || []);
      } catch (err) {
        console.error('fetchEpisodesByMovie error:', err.response?.data || err.message);
      }
    };

    fetchEpisodesByMovie();
  }, [epDetail]);

  const handleaction = (epId) => {
    window.location.href = `/movie/ep/${epId}`;
  };

  const formatViews = (v) => {
    if (v < 1000) setViews(v.toLocaleString());
    else if (v < 1_000_000) setViews(`${(v / 1000).toFixed(1)}K`);
    else if (v < 1_000_000_000) setViews(`${(v / 1_000_000).toFixed(1)}M`);
    else setViews(`${(v / 1_000_000_000).toFixed(1)}B`);
  };

  const handlePageChange = (page) => {
    if (page > 0 && page <= totalPages) setCurrentPage(page);
  };

  const convertMillisecondsToDate = (ms) => {
    const d = new Date(ms);
    const dd = `${d.getDate()}`.padStart(2, '0');
    const mm = `${d.getMonth() + 1}`.padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };

  return (
    <div>
      <Header />
      <div className="detail">
        <div className="info">
          <VideoPlayer
            videoId={id}
            vnname={epDetail?.movie?.vnname}
            ep={epDetail?.name}
          />
        </div>

        <h2 className="movie_name">{epDetail?.name}</h2>
        <div><p>{views} lượt xem</p></div>
      </div>

      <div className="ep_cmt">
        <div className="episodes">
          <h2>Danh sách tập phim</h2>
          <div className="episode-list">
            {episode.map((item) => (
              <div
                key={item?.id}                 // FIX: key duy nhất
                className="episode-item"
                onClick={() => handleaction(item?.id)}
              >
                {item?.name}
              </div>
            ))}
          </div>
        </div>

        <div className="comment">
          <h2>Danh sách bình luận</h2>
          {isAuthenticated ? (
            <>
              <div className="comment_list">
                {comments.map((item) => (
                  <div key={item?.id} className="comment_item">
                    <p className="comment_content">{item?.content}</p>
                    <div className="info_coment_user">
                      <p className="comment_user">{item?.useradd?.username}</p>
                      <p className="comment_date">{convertMillisecondsToDate(item?.timeadd)}</p>
                    </div>
                  </div>
                ))}
                <div className="pagination_user">
                  <a href="#" onClick={() => handlePageChange(currentPage - 1)}>&laquo;</a>
                  {[...Array(totalPages)].map((_, i) => (
                    <a
                      key={i + 1}
                      href="#"
                      className={i + 1 === currentPage ? 'active' : ''}
                      onClick={() => handlePageChange(i + 1)}
                    >
                      {i + 1}
                    </a>
                  ))}
                  <a href="#" onClick={() => handlePageChange(currentPage + 1)}>&raquo;</a>
                </div>
              </div>

              <CommentFormEp userid={user.id} epid={id} />
            </>
          ) : (
            'Bạn phải đăng nhập mới có thể bình luận tập phim!'
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default EpMovie;
