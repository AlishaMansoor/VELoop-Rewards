import jwt from 'jsonwebtoken'
const generateToken = (id) => {
    try {
        let token = jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })
        return token;
    } catch (e) {
        console.log("Error in generating token", e);
    }
}
export default generateToken;