import { Link, useNavigate } from "react-router-dom";
import { Button } from 'antd';
import { tokenManager } from "../utils/tokenManager";
import logo from "../assets/logo.png";

const PageHeader = () => {
    const navigate = useNavigate();
    
    const onLogout = () => {
        tokenManager.removeToken();
        navigate('/login');
    }

    const goToHome = () => {
        navigate('/');
    }

    return (
        <div className="page-header">
            <div className="logo-section" onClick={goToHome} style={{ cursor: 'pointer' }}>
                <img 
                    src={logo} 
                    alt="Home Fixer Logo" 
                    style={{ 
                        width: '32px', 
                        height: '32px', 
                        marginRight: '12px' 
                    }} 
                />
                <span style={{ 
                    fontSize: '18px', 
                    fontWeight: '600', 
                    color: '#262626' 
                }}>
                    Home Fixer
                </span>
            </div>
            <div className="header-actions">
                <Button onClick={onLogout}>Logout</Button>
            </div>
        </div>
    )
}

export default PageHeader;