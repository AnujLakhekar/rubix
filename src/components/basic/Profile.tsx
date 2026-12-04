import { Avatar, Flex } from "@radix-ui/themes";

const Profile = () => {
  const seed = "anuj"

  const getUserProfileImage = (seed: string) => {
    return `https://api.dicebear.com/11.x/initials/svg?seed=${seed}`;
  }


  return (
    <Flex gap="5" align="center">
      <Avatar
        src={getUserProfileImage(seed)}
        style={{ backgroundColor: "var(--gray-6)" }}
        fallback="CT"
        radius="full"
        size="3"
      />
    </Flex>
  );
};

export default Profile;