// components/CoverVideo.js
import Video from "../../assets/videos/cover-video.webm";

const CoverVideo = () => {
    return (
        <div className="cover-video-container">
            <video autoPlay loop muted playsInline className="cover-video"  poster="/images/video-poster.jpg"  loading="lazy">
                <source src={Video} type="video/webm" />s
            </video>
        </div>
    );
};

export default CoverVideo;
