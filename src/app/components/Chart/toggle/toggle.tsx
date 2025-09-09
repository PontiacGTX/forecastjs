import { useState } from 'react';
import stylesToggle from "../styles/toggle/toggle.module.css";

function ToggleComponent({ onToggle }: { onToggle?: (value: boolean) => void }) {
  const [value, setShow] = useState(false);

  return (
    <div>
    <div className={stylesToggle.ctas}>
          <a    
              href="#" 
              className={stylesToggle.buttonToggle}
              onClick={() =>{ 
                setShow(prev => !prev)
                 if(onToggle) {   
                   onToggle(!value);
                  }
              }
              }>
            {value ? 'Hide' : 'Show'} Chart
          </a>
      </div>
    </div>
  );
}

export default ToggleComponent;

