export default {
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    theme: {
        extend: {
            colors: {
                lendio: {
                    dark: "#171E1D",
                    darkAlt: "#182526",
                    cream: "#F4F2F0",
                    white: "#FFFFFF",
                    blue: "#2468C7",
                    blueDark: "#1C5AB1",
                    blueGray: "#7699D5",
                    sand: "#E4DAD3",
                    midGray: "#3F3F3F",
                    borderGray: "#D9D9D9",
                    subtleGray: "#8B918F",
                    lime: "#D9F477",
                    limeAlt: "#B8C98B",
                    limeDark: "#8EA357",
                },
                status: {
                    green: "#4F9D5C",
                    yellow: "#E0A93B",
                    red: "#C74A3A",
                },
            },
            fontFamily: {
                serif: ['"Roboto Serif"', "Georgia", "serif"],
                sans: ['"Inter"', "system-ui", "sans-serif"],
            },
        },
    },
    plugins: [],
};
